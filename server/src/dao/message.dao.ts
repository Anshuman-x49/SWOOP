import mongoose, { type PipelineStage } from "mongoose";
import { messageModel } from "../models/message.model.js";
import { AppError } from "../utils/AppError.js";

const toId = (id: string) => new mongoose.Types.ObjectId(id);
const isObjectId = (id: string) =>
  mongoose.isValidObjectId(id) &&
  new mongoose.Types.ObjectId(id).toString() === id;

/** Fields required to create or retry an outgoing message. */
interface NewMessage {
  senderId: string;
  recipientId: string;
  clientMessageId: string;
  body: string;
}

/** Persistence queries and updates for messages and conversations. */
class MessageDao {
  /** Creates a message once or returns the existing row for an identical retry. */
  async upsert({ senderId, recipientId, clientMessageId, body }: NewMessage) {
    const result = await messageModel.findOneAndUpdate(
      { senderId, clientMessageId },
      { $setOnInsert: { recipientId, body } },
      {
        upsert: true,
        returnDocument: "after",
        includeResultMetadata: true,
      },
    );
    if (!result.value) {
      throw new Error("Message upsert returned no document");
    }
    const created =
      result.lastErrorObject?.upserted != null ||
      result.lastErrorObject?.updatedExisting === false;
    return { message: result.value, created };
  }

  /** Finds messages waiting for delivery to a recipient, oldest first. */
  findUndelivered(recipientId: string, limit = 100) {
    return messageModel
      .find({ recipientId, deliveredAt: null })
      .sort({ _id: 1 })
      .limit(limit)
      .lean();
  }

  /** Latest delivery receipts for a sender reconnecting after being offline. */
  findDeliveredReceipts(senderId: string, limit = 100) {
    // shortcut: only the latest 100 receipts replay, add cursor paging if older receipts must sync.
    return messageModel
      .find({ senderId, deliveredAt: { $ne: null } })
      .sort({ deliveredAt: -1 })
      .limit(limit)
      .select({ _id: 1, clientMessageId: 1, deliveredAt: 1 })
      .lean();
  }

  /** Marks an undelivered message as received by its intended recipient. */
  markDelivered(messageId: string, recipientId: string) {
    return messageModel.findOneAndUpdate(
        {_id: messageId, recipientId, deliveredAt: null},
        {$set: {deliveredAt: new Date()}},
        {returnDocument: "after"}
    ).lean();
  }

  /** Finds a page of conversation history before an optional message cursor. */
  findHistory(userId: string, peerId: string, before?: string, limit = 30) {
    if (!isObjectId(peerId)) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid user id");
    }
    if (before !== undefined && !isObjectId(before)) {
      throw new AppError(400, "VALIDATION_ERROR", "Invalid cursor");
    }
    const safeLimit = Math.min(Math.max(limit, 1), 100);
    return messageModel
      .find({
        $or: [
          { senderId: userId, recipientId: peerId },
          { senderId: peerId, recipientId: userId },
        ],
        ...(before ? { _id: { $lt: toId(before) } } : {}),
      })
      .sort({ _id: -1 })
      .limit(safeLimit)
      .lean();
  }

  /** Builds the conversation list with the latest message and undelivered count per peer. */
  findConversations(userId: string, limit = 30) {
    const me = toId(userId); // aggregate() does not cast strings for you
    const pipeline: PipelineStage[] = [
      { $match: { $or: [{ senderId: me }, { recipientId: me }] } },
      { $sort: { _id: -1 } },
      {
        $group: {
          _id: { $cond: [{ $eq: ["$senderId", me] }, "$recipientId", "$senderId"] },
          lastMessage: { $first: "$$ROOT" },
          pendingCount: {
            $sum: {
              $cond: [
                { $and: [{ $eq: ["$recipientId", me] }, { $eq: ["$deliveredAt", null] }] },
                1,
                0,
              ],
            },
          },
        },
      },
      { $sort: { "lastMessage._id": -1 } },
      { $limit: limit },
      { $lookup: { from: "user", localField: "_id", foreignField: "_id", as: "peer" } },
      { $unwind: "$peer" },
      {
        $project: {
          _id: 0,
          peer: { id: "$peer._id", name: "$peer.name", image: "$peer.image" },
          lastMessage: {
            id: "$lastMessage._id",
            body: "$lastMessage.body",
            senderId: "$lastMessage.senderId",
            createdAt: "$lastMessage.createdAt",
          },
          pendingCount: 1,
        },
      },
    ];
    return messageModel.aggregate(pipeline);
  }
}

/** Shared message DAO instance used by server services and conversation handlers. */
export const messageDao = new MessageDao();
