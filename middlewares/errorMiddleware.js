// middleware/errorMiddleware.js
/* Centralized Express error handler */
/* eslint-disable no-unused-vars */
const errorMiddleware = (err, req, res, next) => {
  // Log full error on the server
  if (process.env.NODE_ENV !== 'test') {
    console.error('❌ Error:', err.stack || err);
  }

  // If headers were already sent, delegate to Express' default handler
  if (res.headersSent) {
    return next(err);
  }

  // Determine status code
  let statusCode = err.status || err.statusCode || res.statusCode;
  statusCode = !statusCode || statusCode < 400 ? 500 : statusCode;

  const payload = {
    success: false,
    status: statusCode,
    message: err.message || 'Something went wrong on the server',
  };

  // Include stack/details only in development
  if (process.env.NODE_ENV === 'development') {
    payload.stack = err.stack;
    if (err.errors) payload.errors = err.errors; // e.g., Mongoose validation errors
  }

  res.status(statusCode).json(payload);
};

module.exports = errorMiddleware;
