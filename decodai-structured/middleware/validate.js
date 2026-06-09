/**
 * DecodAI — Request Validation Middleware
 */

/**
 * Validates POST /api/decode
 * Requires: { code: string }
 */
export function validateDecodeRequest(req, res, next) {
  const { code } = req.body;

  if (!code) {
    return res.status(400).json({ error: "Missing required field: 'code'." });
  }

  if (typeof code !== "string") {
    return res.status(400).json({ error: "'code' must be a string." });
  }

  if (code.trim().length < 5) {
    return res.status(400).json({ error: "Code is too short to analyze (min 5 chars)." });
  }

  if (code.length > 8000) {
    return res.status(400).json({ error: "Code too long. Maximum 8000 characters allowed." });
  }

  next();
}

/**
 * Validates POST /api/chat
 * Requires: { code: string, question: string }
 * Optional: { language: string, summary: string }
 */
export function validateChatRequest(req, res, next) {
  const { code, question } = req.body;

  if (!code || typeof code !== "string") {
    return res.status(400).json({ error: "Missing required field: 'code'." });
  }

  if (!question || typeof question !== "string") {
    return res.status(400).json({ error: "Missing required field: 'question'." });
  }

  if (question.trim().length < 2) {
    return res.status(400).json({ error: "Question is too short." });
  }

  if (question.length > 500) {
    return res.status(400).json({ error: "Question exceeds 500 character limit." });
  }

  next();
}
