// Wrap async route handlers so rejected promises reach Express error middleware.
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

// Export the wrapper for controllers and routes.
module.exports = asyncHandler;
