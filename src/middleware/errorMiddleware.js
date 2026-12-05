// 404 for any route that matched nothing
export const notFound = (req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Central error handler. Express 5 forwards rejected promises here automatically,
// so controllers no longer need try/catch just to avoid an HTML crash page.
export const errorHandler = (err, req, res, next) => {
  // A response already started (e.g. a stream broke mid-send): let Express close it
  if (res.headersSent) return next(err);

  let status = err.status || err.statusCode || 500;
  let message = err.message || "Something went wrong";

  // body-parser throws this when the request body is not valid JSON
  if (err.type === "entity.parse.failed") {
    status = 400;
    message = "Invalid JSON body";
  }

  // Prisma 8 record-not-found
  if (err.code === "P2025") {
    status = 404;
    message = "Resource not found";
  }

  if (status >= 500) {
    console.error("Unhandled error:", err);
  }

  res.status(status).json({
    // never leak stack traces or driver messages to clients in production
    error: status >= 500 && process.env.NODE_ENV === "production"
      ? "Internal server error"
      : message,
  });
};
