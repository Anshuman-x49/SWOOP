import type { Response } from "express";
import type { ApiError, ApiFieldError, ApiSuccess } from "../types/api.js";

/**
 * Writes a successful JSON response with the supplied payload.
 */
export function sendSuccess<T>(
  res: Response,
  statusCode: number,
  message: string,
  data: T,
): Response<ApiSuccess<T>> {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

/**
 * Writes a structured JSON error response.
 */
export function sendError(
  res: Response,
  statusCode: number,
  code: string,
  message: string,
  details: ApiFieldError[],
): Response<ApiError> {
  return res.status(statusCode).json({
    success: false,
    message,
    error: { code, details },
  });
}
