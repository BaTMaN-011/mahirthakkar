import { hasRedis, redis } from "./_redis.js";

// GET  /api/visits → { count }
// POST /api/visits → counts a new visitor, returns { count }
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!hasRedis) return res.status(503).json({ error: "counter not configured" });

  try {
    if (req.method === "POST") {
      const count = await redis("INCR", "visits");
      return res.status(200).json({ count });
    }
    if (req.method === "GET") {
      const count = Number((await redis("GET", "visits")) || 0);
      return res.status(200).json({ count });
    }
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  } catch {
    return res.status(500).json({ error: "counter unavailable" });
  }
}
