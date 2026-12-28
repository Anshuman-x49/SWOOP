import type { SendMessageInput } from "../schemas/message.schema.js";
import { AppError } from "../utils/AppError.js";
import { messageDao } from "../dao/message.dao.js";
import type { DeliveredReceipt, MessageDto } from "../types/socket.js";
import { userDao } from "../dao/user.dao.js";

const PAGE = 100;

type StoredMessage = Awaited<ReturnType<typeof messageDao.findUndelivered>>[number];

/**
 * Converts a persisted message document to the socket-safe public shape.
 */
export function toDto(m: StoredMessage): MessageDto {
  return {
    messageId: m._id.toString(),
    clientMessageId: m.clientMessageId,
    senderId: m.senderId.toString(),
    recipientId: m.recipientId.toString(),
    body: m.body,
    createdAt: m.createdAt.toISOString(),
  };
}

/**
 * Validates the recipient and creates a message with client-side retry semantics.
 *
 * @param senderId - ID of the authenticated sender.
 * @param input - Validated message payload.
 * @returns The created or previously stored message.
 * @throws {AppError} When the recipient is the sender or does not exist.
 */
export async function createMessage(senderId: string, input: SendMessageInput) {
  if (senderId === input.recipientId) {
    throw new AppError(400, "SELF_MESSAGE_NOT_ALLOWED", "Cannot message yourself");
  }
  if (!(await userDao.existsById(input.recipientId))) {
    throw new AppError(404, "RECIPIENT_NOT_FOUND", "Recipient not found");
  }
  const data = { senderId, ...input };
  try {
    return await messageDao.upsert(data);
  } catch (error) {
    // Concurrent retries can race the upsert. The second try finds the row.
    if ((error as { code?: number }).code === 11000) return messageDao.upsert(data);
    throw error;
  }
}

/**
 * Gets up to 100 pending messages and indicates whether more remain.
 */
export async function getPending(userId: string) {
  const rows = await messageDao.findUndelivered(userId, PAGE + 1);
  const hasMore = rows.length > PAGE;
  return { messages: rows.slice(0, PAGE).map(toDto), hasMore };
}

/**
 * Gets delivery receipts generated for messages sent by the socket user.
 */
export async function getReceipts(userId: string): Promise<DeliveredReceipt[]> {
  const rows = await messageDao.findDeliveredReceipts(userId, PAGE);
  return rows.flatMap((r) =>
    r.deliveredAt
      ? [
          {
            messageId: r._id.toString(),
            clientMessageId: r.clientMessageId,
            deliveredAt: r.deliveredAt.toISOString(),
          },
        ]
      : [],
  );
}

/**
 * Marks a message delivered only for its recipient; returns `null` if it cannot be updated.
 */
export function markReceived(messageId: string, userId: string) {
  return messageDao.markDelivered(messageId, userId);
}

/** Lists conversations with peer profile, latest message, and pending count. */
export async function getConversations(userId: string) {
  const rows = await messageDao.findConversations(userId);
  return rows.map((c) => ({
    peer: {
      id: c.peer.id.toString(),
      name: c.peer.name,
      image: c.peer.image ?? null,
    },
    lastMessage: {
      id: c.lastMessage.id.toString(),
      body: c.lastMessage.body,
      senderId: c.lastMessage.senderId.toString(),
      createdAt: c.lastMessage.createdAt.toISOString(),
    },
    pendingCount: c.pendingCount,
  }));
}

/** Loads a page of conversation history between a user and a peer. */
export async function getHistory(
  userId: string,
  peerId: string,
  before?: string,
  limit?: number,
) {
  const rows = await messageDao.findHistory(userId, peerId, before, limit);
  return rows.map(toDto);
}