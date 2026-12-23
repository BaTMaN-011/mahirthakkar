// Contact form inbox. Every message is saved to Redis straight away, so the
// visitor gets an instant "sent". The browser then forwards it to Gmail via
// FormSubmit in the background (that service can be slow).
//
// Read messages: Vercel → Storage → your database → Open in Upstash →
// Data Browser → key "inbox" (newest first).

import { hasRedis, pipeline, clientIp } from "./_redis.js";

const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") return res.status(405).json({ error: "method not allowed" });
  if (!hasRedis) return res.status(503).json({ error: "not configured" });

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = {}; } }
  body = body || {};

  // Bots fill the hidden field; pretend it worked and store nothing.
  if (body._honey) return res.status(200).json({ ok: true });

  const name = clean(body.name, 60);
  const email = clean(body.email, 120);
  const message = clean(body.message, 2000);
  if (!name || !EMAIL_RE.test(email) || message.length < 5) {
    return res.status(400).json({ error: "check your name, email and message" });
  }

  try {
    // At most 5 messages per IP per 10 minutes.
    const key = `ct:rl:${clientIp(req)}`;
    const [, n] = await pipeline(["SET", key, 0, "EX", 600, "NX"], ["INCR", key]);
    if (n > 5) return res.status(429).json({ error: "too many messages — try again later" });

    const entry = { name, email, message, ts: Date.now() };
    await pipeline(["LPUSH", "inbox", JSON.stringify(entry)], ["LTRIM", "inbox", 0, 999]);
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: "server error" });
  }
}
