import { Server as HttpServer } from "node:http";
import type { AppServer } from "../types/socket.js";
import { Server } from "socket.io";
import { socketAuth } from "./auth.socket.js";
import { messageHandler } from "./message.socket.js";

export function initSocket(httpServer: HttpServer) {
  const io: AppServer = new Server(httpServer);
  io.use(socketAuth);

  io.on("connection", (socket) => {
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
