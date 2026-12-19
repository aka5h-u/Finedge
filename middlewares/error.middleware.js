const { AppError } = require("../utils/error");
const { writeToFile } = require("../utils/logger");

const errorHandler = (err, req, res, next) => {
  // A response already started: we can't send another one, let Express close it
  if (res.headersSent) {
    return next(err);
  }

  // Phase 1: decide. Defaults = unexpected bug.
  let statusCode = 500;
  let message = "Internal server error";

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON body";
  } else if (err.name === "CastError") {
    // Any field whose value can't be converted, e.g. id "abc" or amount "ten"
    statusCode = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.name === "ValidationError") {
    // Mongoose schema rule failed (checked after AppError, which shares the name)
    statusCode = 400;
    message = err.message;
  } else if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || "value";
    statusCode = 409;
    message = `${field} already registered`;
  }

  // Phase 2: act, exactly once
  const line = `[${new Date().toISOString()}] ERROR ${req.method} ${req.originalUrl} ${statusCode} ${err.name}: ${err.message}`;
  writeToFile(statusCode === 500 ? `${line}\n${err.stack}` : line);
  res.status(statusCode).json({ message });
};

module.exports = { errorHandler };
