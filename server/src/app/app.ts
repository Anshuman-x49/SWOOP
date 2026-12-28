import express, { type Application } from "express";
import helmet from "helmet";
import morgan from "morgan";
import env from "../config/env.js";
import { fromNodeHeaders, toNodeHandler } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { errorHandler } from "../middleware/error.middleware.js";
import { notFoundHandler } from "../middleware/notFound.middleware.js";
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

app.get(
  "/api/me",
  asyncHandler(async (req, res) => {
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });
    if (!session) throw new AppError(401, "UNAUTHORIZED", "Unauthorized");
    sendSuccess(res, 200, "OK", session.user);
  }),
);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
