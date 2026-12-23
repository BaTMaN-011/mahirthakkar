import { randomUUID } from "node:crypto";
import { clientIp, hasRedis, pipeline, redis } from "./_redis.js";

// GET  /api/guestbook → { entries: [{ id, name, message, ts }] }  (newest first)
// POST /api/guestbook { name, message } → { entry }
//
// To delete a note: open the Upstash console (Vercel → Storage → your database →
// Data Browser), find the "guestbook" list and remove the entry.

const KEY = "guestbook";
const SHOW = 40;
const KEEP = 300;
const COOLDOWN_S = 45;

// Keep this short and obvious; it's a first line of defence, not a full filter.
// Each word matches at the start of a word, so "fucking" is caught but "Essex" isn't.
const BLOCKED = ["fuck", "shit", "bitch", "cunt", "nigg", "faggot", "retard", "porn", "kill yourself", "kys", "madarchod", "bhenchod", "chutiya", "gandu", "randi"];
const BLOCKED_RE = new RegExp(`\\b(${BLOCKED.join("|")})`, "i");

const clean = (s, max) =>
  String(s ?? "")
    .replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);

const hasLink = (s) => /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|xyz|ru|ly|gg|me|co|in|app|link)\b)/i.test(s);
const isBlocked = (s) => BLOCKED_RE.test(s.toLowerCase().replace(/[^a-z ]/g, ""));

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!hasRedis) return res.status(503).json({ error: "guestbook not configured" });

  try {
    if (req.method === "GET") {
      const raw = (await redis("LRANGE", KEY, 0, SHOW - 1)) || [];
      const entries = raw
        .map((r) => { try { return JSON.parse(r); } catch { return null; } })
        .filter(Boolean);
      return res.status(200).json({ entries });
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      if (body.website) return res.status(200).json({ entry: null }); // honeypot: pretend it worked

      const name = clean(body.name, 40);
      const message = clean(body.message, 280);
      if (!name || !message) return res.status(400).json({ error: "add a name and a note" });
      if (hasLink(name) || hasLink(message)) return res.status(400).json({ error: "no links please" });
      if (isBlocked(name) || isBlocked(message)) return res.status(400).json({ error: "keep it kind please" });

      const ip = clientIp(req);
      const ok = await redis("SET", `gb:rl:${ip}`, "1", "EX", COOLDOWN_S, "NX");
      if (!ok) return res.status(429).json({ error: "easy — try again in a minute" });

      const entry = { id: randomUUID(), name, message, ts: Date.now() };
      await pipeline(["LPUSH", KEY, JSON.stringify(entry)], ["LTRIM", KEY, 0, KEEP - 1]);
      return res.status(201).json({ entry });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  } catch {
    return res.status(500).json({ error: "guestbook unavailable — try later" });
  }
}
