import { createServer } from "node:http";
import "./config/db.js";
import app from "./app/app.js";
import env from "./config/env.js";
import { initSocket } from "./sockets/server.socket.js";

/** HTTP and Socket.IO server entry point for the SWOOP backend. */
const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(env.port, () => {
  console.log(`Server running on port ${env.port}...`);
});
