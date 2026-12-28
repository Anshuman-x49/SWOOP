import mongoose from "mongoose";
import { db } from "../config/db.js";
import type { SendMessageInput } from "../schemas/message.schema.js";
import { AppError } from "../utils/AppError.js";
import { messageModel } from "../models/message.model.js";

export async function createMessage(senderId: string, input: SendMessageInput) {
  const { recipientId, clientMessageId, body } = input;

  const recipient = await db
    .collection("user")
    .findOne({ _id: new mongoose.Types.ObjectId(recipientId) });

  if (!recipient) {
    throw new AppError(404, "RECIPIENT_NOT_FOUND", "recipient not found");
  }

  const filter = { senderId, clientMessageId };
  try {
    /** Insert the first time, return the existing row on a retry */
    return await messageModel
      .findOneAndUpdate(
        filter,
        { $setOnInsert: { recipientId, body } },
        { upsert: true, returnDocument: "after" },
      )
      .orFail();
  } catch (error) {
    // Concurrent retries can race the upsert and hit the unique index.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return messageModel.findOne(filter).orFail();
    }
    throw error;
  }
}
