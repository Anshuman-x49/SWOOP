import express, { type Application, type Request } from "express";
import helmet from "helmet";
import morgan from "morgan";
import * as z from "zod";
import env from "../config/env.js";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { errorHandler } from "../middleware/error.middleware.js";
import { notFoundHandler } from "../middleware/notFound.middleware.js";
import { userDao } from "../dao/user.dao.js";
import { getConversations, getHistory } from "../services/message.service.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/** Express application with security, auth, session, and error middleware. */
const app: Application = express();

app.use(helmet());
app.use(morgan(env.nodeEnv === "production" ? "combined" : "dev"));

// Must be before body parsers so better-auth can read the request stream.
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

async function requireUser(req: Request) {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session) throw new AppError(401, "UNAUTHORIZED", "Unauthorized");
  return session.user;
}

const emailQuerySchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email()),
});

const messageHistoryQuerySchema = z.object({
  before: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

app.get(
  "/api/me",
  asyncHandler(async (req, res) => {
    const user = await requireUser(req);
    sendSuccess(res, 200, "OK", user);
  }),
);

app.get(
  "/api/users",
  asyncHandler(async (req, res) => {
    await requireUser(req);
    const { email } = emailQuerySchema.parse(req.query);
    const user = await userDao.findByEmail(email);
    if (!user) throw new AppError(404, "USER_NOT_FOUND", "User not found");
    sendSuccess(res, 200, "OK", {
      id: user._id.toString(),
      name: user.name,
      image: user.image ?? null,
    });
  }),
);

app.get(
  "/api/conversations",
  asyncHandler(async (req, res) => {
    const user = await requireUser(req);
    sendSuccess(res, 200, "OK", await getConversations(user.id));
  }),
);

app.get(
  "/api/messages/:peerId",
  asyncHandler(async (req, res) => {
    const user = await requireUser(req);
    const { before, limit } = messageHistoryQuerySchema.parse(req.query);
    const peerId = String(req.params.peerId ?? "");
    sendSuccess(res, 200, "OK", await getHistory(user.id, peerId, before, limit));
  }),
);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
