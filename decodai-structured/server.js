/**
 * DecodAI Backend — Express.js API
 * Handles code explanation, chat, and report generation
 * using the Anthropic Claude API.
 */

import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { validateDecodeRequest, validateChatRequest } from "./middleware/validate.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import decodeRouter from "./routes/decode.js";
import chatRouter from "./routes/chat.js";
import healthRouter from "./routes/health.js";

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Security ────────────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(",") || "*",
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"],
}));

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: "50kb" }));

// ─── Rate Limiting ────────────────────────────────────────────────────────────
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

const decodeLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,
  message: { error: "Decode limit reached. Wait a moment and try again." },
});

app.use(globalLimiter);

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/health", healthRouter);
app.use("/api/decode", decodeLimiter, validateDecodeRequest, decodeRouter);
app.use("/api/chat", validateChatRequest, chatRouter);

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🟢 DecodAI API running on http://localhost:${PORT}`);
  console.log(`   POST /api/decode  — Explain code`);
  console.log(`   POST /api/chat    — Ask follow-up questions`);
  console.log(`   GET  /health      — Health check\n`);
});

export default app;
