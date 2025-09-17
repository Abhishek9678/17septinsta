const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Log the error for debugging
  console.error(`[${new Date().toISOString()}] Error: ${message}`);
  console.error(err.stack);

  // Don't leak stack traces in production
  const errorResponse = process.env.NODE_ENV === 'production'
    ? { message }
    : { message, stack: err.stack };

  res.status(statusCode).json({
    success: false,
    error: errorResponse
  });
};

export default errorHandler;