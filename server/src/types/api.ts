/** JSON response returned for a successful API operation. */
export interface ApiSuccess<T> {
  success: true;
  message: string;
  data: T;
}

/** Field-level validation detail included in API errors. */
export interface ApiFieldError {
  field: string;
  message: string;
}

/** JSON response returned for a failed API operation. */
export interface ApiError {
  success: false;
  message: string;
  error: {
    code: string;
    details: ApiFieldError[];
  };
}
