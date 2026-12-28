import {
  receivedSchema,
  sendMessageSchema,
} from "../schemas/message.schema.js";
import {
  createMessage,
  getPending,
  markReceived,
  toDto,
} from "../services/message.service.js";
import type { AppSocket } from "../types/socket.js";
import { AppError } from "../utils/AppError.js";

function failure(event: string, error: unknown) {
  if (error instanceof AppError)
    return { ok: false as const, code: error.code };
  console.error(`${event} failed:`, error);
  return { ok: false as const, code: "INTERNAL_SERVER_ERROR" };
}

/**
 * Registers the `message:send` event handler and acknowledgement response.
 */
export function messageHandler(socket: AppSocket) {
  const userId = socket.data.user.id;

  socket.on("message:send", async (payload, ack) => {
    if (typeof ack !== "function") return;
    const parsed = sendMessageSchema.safeParse(payload);
    if (!parsed.success) return ack({ ok: false, code: "VALIDATION_ERROR" });

    try {
      const message = await createMessage(userId, parsed.data);
      ack({
        ok: true,
        messageId: message.id,
        createdAt: message.createdAt.toISOString(),
      });
      // Saved first, then pushed. An offline user's room is just empty.
      if (!message.deliveredAt) {
        socket
          .to(`user:${message.recipientId.toString()}`)
          .emit("message:new", toDto(message));
      }
    } catch (error) {
      ack(failure("message:send", error));
    }
  });

  socket.on("message:received", async (payload, ack) => {
    const parsed = receivedSchema.safeParse(payload);
    if (!parsed.success) return ack?.({ ok: false, code: "VALIDATION_ERROR" });

    try {
      const message = await markReceived(parsed.data.messageId, userId);
      // null means already delivered or not yours: nothing to announce.
      if (message?.deliveredAt) {
        socket
          .to(`user:${message.senderId.toString()}`)
          .emit("message:delivered", {
            messageId: message._id.toString(),
            clientMessageId: message.clientMessageId,
            deliveredAt: message.deliveredAt.toISOString(),
          });
      }
      ack?.({ ok: true });
    } catch (error) {
      ack?.(failure("message:received", error));
    }
  });

  socket.on("message:sync", async (ack) => {
    if (typeof ack !== "function") return;
    try {
      ack({ ok: true, ...(await getPending(userId)) });
    } catch (error) {
      ack(failure("message:sync", error));
    }
  });
}
