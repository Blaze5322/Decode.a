import { Router } from "express";

const router = Router();

const START_TIME = Date.now();

/**
 * GET /health
 * Returns server status and uptime
 */
router.get("/", (req, res) => {
  const uptimeMs = Date.now() - START_TIME;
  const uptimeSec = Math.floor(uptimeMs / 1000);

  res.json({
    status: "ok",
    service: "DecodAI API",
    version: "3.0.0",
    uptime_seconds: uptimeSec,
    timestamp: new Date().toISOString(),
    endpoints: {
      decode: "POST /api/decode",
      chat:   "POST /api/chat",
      health: "GET  /health",
    },
  });
});

export default router;
