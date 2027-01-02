import ApiError from "../utils/ApiError.js";
import logger from "../utils/logger.js";

const errorHandler = (err, req, res, _next) => {
  const isProd = process.env.NODE_ENV === "production";
  let statusCode = 500;
  let message = "Internal Server Error";
  const errorResponse = {
    success: false,
    message,
  };

  if (req?.id) {
    errorResponse.requestId = req.id;
  }

  // Handle ApiError
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    if (err.code) {
      errorResponse.code = err.code;
    }
    if (statusCode >= 500) {
      logger.error(
        { err, requestId: req?.id, path: req?.originalUrl, method: req?.method },
        "Operational server error"
      );
      const isSafeCoded503 = statusCode === 503 && Boolean(err.code);
      message = isProd && !isSafeCoded503 ? "Internal Server Error" : err.message;
    } else {
      message = err.message;
    }
    errorResponse.message = message;
  }
  // Handle Mongoose ValidationError
  else if (err.name === "ValidationError") {
    statusCode = 400;
    const messages = Object.values(err.errors || {}).map((val) => val.message);
    message = `Validation Error: ${messages.join(", ")}`;
    errorResponse.code = "VALIDATION_ERROR";
    errorResponse.message = message;
  }
  // Handle Mongoose CastError (invalid ObjectId)
  else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource identifier.";
    errorResponse.code = "INVALID_ID";
    errorResponse.message = message;
  }
  // Handle Mongoose duplicate key error
  else if (err.code === 11000) {
    statusCode = 409;
    const field =
      err.keyValue && typeof err.keyValue === "object"
        ? Object.keys(err.keyValue)[0] || "Field"
        : "Field";
    message = `${field} already exists.`;
    errorResponse.code = "DUPLICATE_KEY";
    errorResponse.message = message;
  }
  // Handle JWT errors
  else if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid token.";
    errorResponse.code = "TOKEN_INVALID";
    errorResponse.message = message;
  } else if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Token expired.";
    errorResponse.code = "TOKEN_EXPIRED";
    errorResponse.message = message;
  } else if (err.code === "EBADCSRFTOKEN") {
    statusCode = 403;
    message = "Invalid CSRF token.";
    errorResponse.code = "EBADCSRFTOKEN";
    errorResponse.message = message;
  }
  // Handle body-parser payload too large
  else if (err.type === "entity.too.large" || err.status === 413) {
    statusCode = 413;
    message = "Request payload too large.";
    errorResponse.code = "PAYLOAD_TOO_LARGE";
    errorResponse.message = message;
  }
  // Handle malformed JSON body
  else if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    statusCode = 400;
    message = "Invalid JSON payload.";
    errorResponse.code = "INVALID_JSON";
    errorResponse.message = message;
  }
  // Handle unexpected errors — never leak raw error messages in production
  else {
    logger.error(
      { err, requestId: req?.id, path: req?.originalUrl, method: req?.method },
      "Unhandled server error"
    );
    if (!isProd && err.message) {
      message = err.message;
      errorResponse.message = message;
    }
  }

  // Include stack trace in development mode
  if (process.env.NODE_ENV === "development") {
    errorResponse.stack = err.stack;
  }

  res.status(statusCode).json(errorResponse);
};

export default errorHandler;
