import mongoose, { type PipelineStage } from "mongoose";
import { messageModel } from "../models/message.model.js";

const toId = (id: string) => new mongoose.Types.ObjectId(id);

/** Fields required to create or retry an outgoing message. */
interface NewMessage {
  senderId: string;
  recipientId: string;
  clientMessageId: string;
  body: string;
}

class MessageDao {
  /** Creates a message once or returns the existing row for an identical retry. */
  upsert({ senderId, recipientId, clientMessageId, body }: NewMessage) {
    return messageModel
      .findOneAndUpdate(
        { senderId, clientMessageId },
        { $setOnInsert: { recipientId, body } },
        { upsert: true, returnDocument: "after" },
      )
      .orFail();
  }

  findUndelivered(recipientId: string, limit = 100) {
    return messageModel
      .find({ recipientId, deliveredAt: null })
      .sort({ _id: 1 })
      .limit(limit)
      .lean();
  }

  markDelivered(messageId: string, recipientId: string) {
    return messageModel.findOneAndUpdate(
        {_id: messageId, recipientId, deliveredAt: null},
        {$set: {deliveredAt: new Date()}},
        {returnDocument: "after"}
    ).lean();
  }

  findHistory(userId: string, peerId: string, before?: string, limit = 30) {
    return messageModel.find({
      $or: [
        { senderId: userId, recipientId: peerId },
        { senderId: peerId, recipientId: userId },
      ],
      ...(before && { _id: { $lt: toId(before) } }),
    })
      .sort({ _id: -1 })
      .limit(limit)
      .lean();
  }

  // Chat list: latest message per person, plus undelivered count.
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
