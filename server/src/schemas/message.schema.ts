import mongoose from "mongoose";
import * as z from "zod";

/** Validates a client send request before it reaches the message service. */
export const sendMessageSchema = z.object({
  clientMessageId: z.uuid(),
  recipientId: z
    .string()
    .refine(
      (val) =>
        mongoose.isValidObjectId(val) &&
        new mongoose.Types.ObjectId(val).toString() === val,
      { message: "Invalid ObjectId" },
    ),
  body: z.string().trim().min(1).max(4000),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;

/** Validates a delivered-message acknowledgement payload. */
export const receivedSchema = z.object({
  messageId: z
    .string()
    .refine(
      (val) =>
        mongoose.isValidObjectId(val) &&
        new mongoose.Types.ObjectId(val).toString() === val,
      { message: "Invalid ObjectId" },
    ),
});
