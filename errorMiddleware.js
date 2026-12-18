// Handle unknown API paths with a consistent JSON response.
function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  res.status(404);
  next(error);
}

// Convert thrown errors into safe JSON responses.
function errorHandler(error, req, res, next) {
  // Log details on the server while returning a controlled message to clients.
  console.error(error);

  let statusCode = res.statusCode >= 400 ? res.statusCode : 500;
  let message = error.message || "An unexpected server error occurred.";

  // Translate common MongoDB errors into useful client responses.
  if (error.code === 11000) {
    statusCode = 409;
    message = "An account with this email address already exists.";
  } else if (error.name === "ValidationError" || error.name === "CastError") {
    statusCode = 400;
    message = error.message;
  }

  // Avoid exposing stack traces or internal implementation details.
  res.status(statusCode).json({
    message: statusCode === 500 ? "Internal server error. Please try again." : message
  });
}

// Export both middleware functions.
module.exports = { notFound, errorHandler };
