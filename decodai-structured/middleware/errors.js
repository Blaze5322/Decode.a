/**
 * DecodAI — Error Handling Middleware
 */

/**
 * 404 handler — catches any unmatched routes
 */
export function notFound(req, res, next) {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
    available: {
      decode: "POST /api/decode",
      chat:   "POST /api/chat",
      health: "GET  /health",
    },
  });
}

/**
 * Global error handler — catches anything passed to next(err)
 */
export function errorHandler(err, req, res, next) {
  // Anthropic API errors
  if (err?.status && err?.error) {
    return res.status(err.status).json({
      error: "Anthropic API error: " + (err.error?.message || "Unknown error"),
    });
  }

  // JSON parse errors from express.json()
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ error: "Invalid JSON in request body." });
  }

  // Payload too large
  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body too large. Max 50kb." });
  }

  // Generic fallback
  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Internal server error. Please try again.",
  });
}
