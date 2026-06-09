import { Router } from "express";
import client from "../lib/anthropic.js";

const router = Router();

/**
 * POST /api/decode
 * Body: { code: string }
 * Returns: full DecodAI analysis JSON
 */
router.post("/", async (req, res, next) => {
  try {
    const { code } = req.body;

    if (!code || typeof code !== "string") {
      return res.status(400).json({ error: "Missing or invalid 'code' field." });
    }

    if (code.trim().length < 5) {
      return res.status(400).json({ error: "Code is too short to analyze." });
    }

    if (code.length > 8000) {
      return res.status(400).json({ error: "Code exceeds maximum length of 8000 characters." });
    }

    const prompt = buildDecodePrompt(code);

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1500,
      messages: [{ role: "user", content: prompt }],
    });

    const rawText = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(502).json({ error: "AI returned an unexpected response. Try again." });
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      return res.status(502).json({ error: "Failed to parse AI response. Try again." });
    }

    if (!Array.isArray(parsed.blocks)) {
      return res.status(502).json({ error: "Invalid AI response structure." });
    }

    return res.json({
      success: true,
      usage: {
        input_tokens: message.usage.input_tokens,
        output_tokens: message.usage.output_tokens,
      },
      data: parsed,
    });

  } catch (err) {
    next(err);
  }
});

function buildDecodePrompt(code) {
  return `You are DecodAI, a code explanation engine. Analyze the code below.
Return ONLY a single valid JSON object. No markdown fences, no extra text before or after.

{
  "language": "detected language name",
  "complexity": "LOW|MEDIUM|HIGH",
  "complexity_pct": 40,
  "summary": "one sentence what this code does",
  "bug_count": 0,
  "fix_count": 0,
  "blocks": [
    {
      "id": 1,
      "type": "function|logic|import|variable|class|loop|bug|refactor",
      "code": "short snippet max 55 chars",
      "explanation": "clear explanation max 28 words",
      "simplified": "ELI10 explanation max 18 words",
      "is_bug": false,
      "bug_desc": ""
    }
  ],
  "diffs": [
    {
      "title": "improvement title",
      "original": "original code snippet",
      "improved": "improved code snippet",
      "reason": "why this is better max 18 words"
    }
  ],
  "quiz": [
    {
      "q": "question about the code",
      "opts": ["option A", "option B", "option C", "option D"],
      "ans": 0
    }
  ]
}

Rules:
- blocks: max 6 items
- diffs: max 3 items (empty array [] if no improvements needed)
- quiz: exactly 2 items
- complexity_pct: integer 0-100
- bug_count and fix_count must match actual counts in blocks/diffs

Code to analyze:
\`\`\`
${code.slice(0, 6000)}
\`\`\``;
}

export default router;
