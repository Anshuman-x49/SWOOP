import type { Server, Socket } from "socket.io";
import type { auth } from "../lib/auth.js";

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

export interface DeliveredReceipt {
  messageId: string;
  clientMessageId: string;
  deliveredAt: string;
}

type Fail = { ok: false; code: string };
/** Result acknowledged after handling a socket message event. */
export type SendAck = { ok: true; messageId: string; createdAt: string } | Fail;
export type ReceivedAck = { ok: true } | Fail;
export type SyncAck =
  | {
      ok: true;
      messages: MessageDto[];
      hasMore: boolean;
      receipts: DeliveredReceipt[];
    }
  | Fail;

export interface ClientEvents {
  "message:send": (payload: unknown, ack?: (res: SendAck) => void) => void;
  "message:received": (
    payload: unknown,
    ack?: (res: ReceivedAck) => void,
  ) => void;
  "message:sync": (ack?: (res: SyncAck) => void) => void;
}

export interface ServerEvents {
  "message:new": (message: MessageDto) => void;
  "message:delivered": (receipt: DeliveredReceipt) => void;
}

type NoEvent = Record<string, never>;
export type AppServer = Server<ClientEvents, ServerEvents, NoEvent, SocketData>;
export type AppSocket = Socket<ClientEvents, ServerEvents, NoEvent, SocketData>;
