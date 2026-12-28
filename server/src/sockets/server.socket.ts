import { Server as HttpServer } from "node:http";
import type { AppServer } from "../types/socket.js";
import { Server } from "socket.io";
import { getSocketSession, socketAuth } from "./auth.socket.js";
import { messageHandler } from "./message.socket.js";

/**
 * Attaches authentication and message handlers to a Socket.IO server.
 *
 * @param httpServer - HTTP server used to create the Socket.IO instance.
 * @returns The initialized Socket.IO server.
 */
export function initSocket(httpServer: HttpServer) {
  const io: AppServer = new Server(httpServer);
  io.use(socketAuth);

  io.on("connection", (socket) => {
    // Handshake auth runs once; re-check before every event so sign-out revokes access.
    socket.use(async (_packet, next) => {
      try {
        const session = await getSocketSession(socket);
        if (!session) {
          socket.disconnect(true);
          return;
        }
        socket.data.user = session.user;
        next();
      } catch (error) {
        console.error("Socket session check failed : ", error);
        socket.disconnect(true);
      }
    });

    const { id: userId } = socket.data.user;
    socket.join(`user:${userId}`);
    messageHandler(socket);
    console.log(`Connected: user ${userId}, socket ${socket.id}`);

    socket.on("disconnect", (reason) => {
      console.log(`Disconnected: user ${userId} (${reason})`);
    });
  });

  return io;
}
