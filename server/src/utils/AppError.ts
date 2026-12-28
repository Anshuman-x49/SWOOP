import type { ApiFieldError } from "../types/api.js";

/**
 * Application error that carries an HTTP status, stable API code, and field details.
 */
export class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: string,
    message: string,
    public readonly details: ApiFieldError[] = [],
  ) {
    super(message);
    this.name = "AppError";
  }
}
