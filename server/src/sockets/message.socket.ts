import { sendMessageSchema } from "../schemas/message.schema.js";
import { createMessage } from "../services/message.service.js";
import type { AppSocket } from "../types/socket.js";
import { AppError } from "../utils/AppError.js";

/**
 * Registers the `message:send` event handler and acknowledgement response.
 */
export function messageHandler(socket: AppSocket) {
  socket.on("message:send", async (payload, ack) => {
    if (typeof ack != "function") return;

    const parsed = sendMessageSchema.safeParse(payload);
    if (!parsed.success) return ack({ ok: false, code: "VALIDATION_ERROR" });

    try {
      const message = await createMessage(socket.data.user.id, parsed.data);
      ack({
        ok: true,
        messageId: message.id,
        createdAt: message.createdAt.toISOString(),
      });
    } catch (error) {
      if (error instanceof AppError)
        return ack({ ok: false, code: error.code });
      console.error("message:send failed:", error);
      ack({ ok: false, code: "INTERNAL_SERVER_ERROR" });
    }
  });
}
