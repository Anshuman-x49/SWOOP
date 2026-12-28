import mongoose, { type InferSchemaType } from "mongoose";

/** Stored fields and indexes used for chat message persistence. */
const messageSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    clientMessageId: {
      type: String,
      required: true,
    },
    body: {
      type: String,
      required: true,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

/** A retry of the same send can never create a second row. */
messageSchema.index({ senderId: 1, clientMessageId: 1 }, { unique: true });

/** For "what have I not received yet?" */
messageSchema.index({ recipientId: 1, deliveredAt: 1, _id: 1 });

/** For replaying delivery receipts when the sender reconnects. */
messageSchema.index({ senderId: 1, deliveredAt: 1 });

export type Message = InferSchemaType<typeof messageSchema>;
export const messageModel = mongoose.model("Message", messageSchema);
