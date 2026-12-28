import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import type { AppSocket } from "../types/socket.js";

/** Reads the current Better Auth session using the socket handshake headers. */
export function getSocketSession(socket: AppSocket) {
  return auth.api.getSession({
    headers: fromNodeHeaders(socket.handshake.headers),
  });
}

/**
 * Authenticates a socket handshake using the same session mechanism as HTTP routes.
 *
 * @param socket - Socket attempting to connect.
 * @param next - Middleware callback used to accept or reject the connection.
 */
export async function socketAuth(
  socket: AppSocket,
  next: (err?: Error) => void,
) {
  try {
    const session = await getSocketSession(socket);
    if (!session) return next(new Error("Unauthorized"));
    socket.data.user = session.user;
    next();
  } catch (error) {
    console.error("Socket auth failed : ", error);
    next(new Error("Internal server error"));
  }
}
