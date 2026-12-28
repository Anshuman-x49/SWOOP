import type { Server, Socket } from "socket.io";
import type { auth } from "../lib/auth.js";

/** Wire representation of a chat message sent to a socket client. */
export interface MessageDto {
  messageId: string;
  clientMessageId: string;
  senderId: string;
  recipientId: string;
  body: string;
  createdAt: string;
}

/** Session data attached to an authenticated socket connection. */
export interface SocketData {
  user: typeof auth.$Infer.Session.user;
}

/** Delivery metadata replayed to a sender after reconnecting. */
export interface DeliveredReceipt {
  messageId: string;
  clientMessageId: string;
  deliveredAt: string;
}

type Fail = { ok: false; code: string };

/** Result acknowledged after handling a socket message event. */
export type SendAck = { ok: true; messageId: string; createdAt: string } | Fail;

/** Result acknowledged after marking a message received. */
export type ReceivedAck = { ok: true } | Fail;

/** Result returned by a socket sync request. */
export type SyncAck =
  | {
      ok: true;
      messages: MessageDto[];
      hasMore: boolean;
      receipts: DeliveredReceipt[];
    }
  | Fail;

/** Client-to-server socket events and their optional acknowledgement callbacks. */
export interface ClientEvents {
  "message:send": (payload: unknown, ack?: (res: SendAck) => void) => void;
  "message:received": (
    payload: unknown,
    ack?: (res: ReceivedAck) => void,
  ) => void;
  "message:sync": (ack?: (res: SyncAck) => void) => void;
}

/** Server-to-client events emitted for new messages and delivery receipts. */
export interface ServerEvents {
  "message:new": (message: MessageDto) => void;
  "message:delivered": (receipt: DeliveredReceipt) => void;
}

type NoEvent = Record<string, never>;
export type AppServer = Server<ClientEvents, ServerEvents, NoEvent, SocketData>;
export type AppSocket = Socket<ClientEvents, ServerEvents, NoEvent, SocketData>;
