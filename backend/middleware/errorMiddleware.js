"use strict";

function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let statusCode = error.statusCode || error.status || 500;
  let message = error.message || "An unexpected server error occurred.";
  let details;

  if (error.name === "ValidationError") {
    statusCode = 400;
    details = Object.values(error.errors).map((item) => item.message);
    message = "Request validation failed.";
  } else if (error.name === "CastError") {
    statusCode = 400;
    message = "A supplied identifier or value is invalid.";
  } else if (error.code === 11000) {
    statusCode = 409;
    message = "A record with that email or SKU already exists.";
  } else if (error.name === "MulterError") {
    statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    message = error.code === "LIMIT_FILE_SIZE" ? "An image exceeds the upload size limit." : "The image upload is invalid.";
  }

  if (statusCode >= 500) {
    console.error("Request failed:", error);
    message = process.env.NODE_ENV === "production" ? "An unexpected server error occurred." : message;
  }

  res.status(statusCode).json({ error: message, ...(details ? { details } : {}) });
}

module.exports = { notFound, errorHandler };
