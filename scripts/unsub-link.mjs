#!/usr/bin/env node
/**
 * Build the unsubscribe link for one or more email addresses.
 *
 *   UNSUB_SECRET=... node scripts/unsub-link.mjs jane@acme.com bob@shop.ae
 *   echo jane@acme.com | UNSUB_SECRET=... node scripts/unsub-link.mjs      # one address per line
 *
 * Output: one URL per address:  https://websmith.ae/unsubscribe?e=<email>&t=<token>
 * token = base64url( HMAC-SHA256( UNSUB_SECRET, email.trim().toLowerCase() ) )  — must match lib/unsub.ts.
 * Set UNSUB_BASE_URL to change the base (default https://websmith.ae).
 *
 * Same thing in Python:
 *   import hmac, hashlib, base64, urllib.parse
 *   def unsub_link(email, secret, base="https://websmith.ae"):
 *       e = email.strip().lower()
 *       t = base64.urlsafe_b64encode(hmac.new(secret.encode(), e.encode(), hashlib.sha256).digest()).rstrip(b"=").decode()
 *       return f"{base}/unsubscribe?e={urllib.parse.quote(e, safe='')}&t={t}"
 *
 * For the List-Unsubscribe headers (RFC 8058) use the same URL:
 *   List-Unsubscribe: <https://websmith.ae/unsubscribe?e=...&t=...>, <mailto:optout@websmith.ae?subject=unsubscribe>
 *   List-Unsubscribe-Post: List-Unsubscribe=One-Click
 */
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";

const secret = process.env.UNSUB_SECRET;
if (!secret) {
  console.error("Set UNSUB_SECRET (same value as in Vercel).");
  process.exit(1);
}
const base = (process.env.UNSUB_BASE_URL || "https://websmith.ae").replace(/\/$/, "");

let emails = process.argv.slice(2);
if (emails.length === 0 && !process.stdin.isTTY) {
  emails = readFileSync(0, "utf8").split(/\r?\n/);
}
for (const raw of emails) {
  const email = raw.trim().toLowerCase();
  if (!email) continue;
  const t = createHmac("sha256", secret).update(email).digest("base64url");
  console.log(`${base}/unsubscribe?e=${encodeURIComponent(email)}&t=${t}`);
}
