import type { Server, Socket } from "socket.io";
import type { auth } from "../lib/auth.js";

export interface SocketData {
  user: typeof auth.$Infer.Session.user;
}

type NoEvent = Record<string, never>;
export type AppServer = Server<NoEvent, NoEvent, NoEvent, SocketData>;
export type AppSocket = Socket<NoEvent, NoEvent, NoEvent, SocketData>;
