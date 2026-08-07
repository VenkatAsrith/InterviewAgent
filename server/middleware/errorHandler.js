/**
 * Centralized Express Error Handling Middleware.
 * Standardizes error responses into the specification-mandated envelope.
 */
export const errorHandler = (err, req, res, next) => {
  // If headers already sent, delegate to default express error handler
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.status || err.statusCode || 500;
  let code = err.code || 'INTERNAL_SERVER_ERROR';
  let message = err.message || 'An unexpected error occurred on the server.';
  let details = err.details || null;

  // Map known statuses to specific error codes if code is generic
  if (code === 'INTERNAL_SERVER_ERROR') {
    if (statusCode === 400) {
      code = 'BAD_REQUEST';
    } else if (statusCode === 401) {
      code = 'UNAUTHORIZED';
    } else if (statusCode === 403) {
      code = 'FORBIDDEN';
    } else if (statusCode === 404) {
      code = 'NOT_FOUND';
    } else if (statusCode === 409) {
      code = 'CONFLICT';
    } else if (statusCode === 429) {
      code = 'RATE_LIMITED';
    } else if (statusCode === 502) {
      code = 'UPSTREAM_AI_FAILURE';
    }
  }

  // Structured logging of unhandled server faults (500s)
  if (statusCode >= 500) {
    console.error(JSON.stringify({
      event: 'server_error',
      url: req.originalUrl,
      method: req.method,
      statusCode,
      code,
      message,
      stack: err.stack,
      timestamp: new Date().toISOString()
    }));
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      details
    }
  });
};
