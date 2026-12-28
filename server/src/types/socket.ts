import type { Server, Socket } from "socket.io";
import type { auth } from "../lib/auth.js";

export interface SocketData {
  user: typeof auth.$Infer.Session.user;
}

type NoEvent = Record<string, never>;

export type SendAck =
  | { ok: true; messageId: string; createdAt: string }
  | { ok: false; code: string };

export interface ClientEvents {
  "message:send": (payload: unknown, ack?: (res: SendAck) => void) => void;
}

export type AppServer = Server<ClientEvents, NoEvent, NoEvent, SocketData>;

export type AppSocket = Socket<ClientEvents, NoEvent, NoEvent, SocketData>;