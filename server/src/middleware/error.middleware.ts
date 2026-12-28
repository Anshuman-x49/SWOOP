import type { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import * as z from "zod";
import { AppError } from "../utils/AppError.js";
import { sendError } from "../utils/apiResponse.js";

/**
 * Converts application, validation, database, and unexpected errors into API responses.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    sendError(res, err.statusCode, err.code, err.message, err.details);
    return;
  }

  if (err instanceof SyntaxError && "body" in err) {
    sendError(res, 400, "VALIDATION_ERROR", "Malformed JSON request body", []);
    return;
  }

  if (err instanceof z.ZodError) {
    sendError(
      res,
      400,
      "VALIDATION_ERROR",
      "Please check the request values",
      err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    sendError(res, 400, "VALIDATION_ERROR", "Please check the request values", [
      { field: err.path, message: "Invalid value" },
    ]);
    return;
  }

  if (
    typeof err === "object" &&
    err !== null &&
    "code" in err &&
    err.code === 11000
  ) {
    sendError(res, 409, "CONFLICT", "A record with that value already exists", []);
    return;
  }
  console.error(err);
  sendError(res, 500, "INTERNAL_SERVER_ERROR", "Internal server error", []);
};
