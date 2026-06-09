import { Router } from "express";
import client from "../lib/anthropic.js";

const router = Router();

/**
 * POST /api/chat
 * Body: { code: string, language: string, summary: string, question: string }
 * Returns: { answer: string }
 */
router.post("/", async (req, res, next) => {
  try {
    const { code, language, summary, question } = req.body;

    if (!question || typeof question !== "string" || question.trim().length < 2) {
      return res.status(400).json({ error: "Missing or invalid 'question' field." });
    }

    if (!code || typeof code !== "string") {
      return res.status(400).json({ error: "Missing 'code' field — required for context." });
    }

    if (question.length > 500) {
      return res.status(400).json({ error: "Question exceeds 500 character limit." });
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 300,
      messages: [
        {
          role: "user",
          content: `You are DecodAI, a code explanation assistant.

Context:
- Language: ${language || "Unknown"}
- Summary: ${summary || "N/A"}
- Code snippet:
\`\`\`
${code.slice(0, 1500)}
\`\`\`

User question: ${question.trim()}

Answer in 1-3 plain sentences. No markdown. Be concise and beginner-friendly.`,
        },
      ],
    });

    const answer = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("")
      .trim();

    return res.json({
      success: true,
      answer: answer || "I could not generate an answer. Try rephrasing.",
    });

  } catch (err) {
    next(err);
  }
});

export default router;
