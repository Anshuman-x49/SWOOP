import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import type { AppSocket } from "../types/socket.js";

export async function socketAuth(
  socket: AppSocket,
  next: (err?: Error) => void,
) {
  try {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(socket.handshake.headers),
    });
    if (!session) return next(new Error("Unauthorized"));
    socket.data.user = session.user;
    next();
  } catch (error) {
    console.error("Socket auth failed : ", error);
    next(new Error("Internal server error"));
  }
}
