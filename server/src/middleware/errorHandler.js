// `code` lets the client show the error in the player's language (utils/apiError.js);
// `message` stays English, for logs and tools.
export function errorHandler(err, req, res, next) {
  console.error(err.stack);
  const validation = err.name === 'ValidationError';
  const status = err.statusCode || (validation ? 400 : 500);
  res.status(status).json({
    code: validation ? 'invalidInput' : status >= 500 ? 'serverError' : undefined,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

export function notFound(req, res) {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
}
