class ApiError extends Error {
  /**
   * Backward-compatible constructor:
   * - new ApiError(401, "Expired", "TOKEN_EXPIRED") -> code = "TOKEN_EXPIRED", isOperational = true
   * - new ApiError(500, "Boom", false)              -> code = null, isOperational = false
   * - new ApiError(400, "Bad input")                -> code = null, isOperational = true
   */
  constructor(statusCode, message, codeOrOperational = null, stack = "") {
    super(message);
    this.statusCode = statusCode;

    if (typeof codeOrOperational === "string" && codeOrOperational.trim()) {
      this.code = codeOrOperational.trim();
      this.isOperational = true;
    } else if (typeof codeOrOperational === "boolean") {
      this.code = null;
      this.isOperational = codeOrOperational;
    } else {
      this.code = null;
      this.isOperational = true;
    }

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export default ApiError;
