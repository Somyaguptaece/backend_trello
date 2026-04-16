export function notFoundHandler(req, res) {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = error.status || 500;
  res.status(statusCode).json({
    message: error.message || "Something went wrong",
    details: error.details || undefined,
  });
}
