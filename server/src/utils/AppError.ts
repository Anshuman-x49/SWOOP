import type { ApiFieldError } from "../types/api.js";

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
