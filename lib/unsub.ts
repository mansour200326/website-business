import { createHmac, timingSafeEqual } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { list, put } from "@vercel/blob";

/**
 * Opt-out (unsubscribe) store + link tokens for business outreach emails.
 *
 * Link format:  https://websmith.ae/unsubscribe?e=<email>&t=<token>
 *   token = base64url( HMAC-SHA256( UNSUB_SECRET, lowercased+trimmed email ) )
 *
 * Storage:
 *   - Production: Vercel Blob (private store, env BLOB_READ_WRITE_TOKEN).
 *     One tiny blob per address, at  unsubscribes/<base64url(email)>.<source>.json
 *     so the whole list can be read with list() alone (email = pathname,
 *     date = uploadedAt, source = extension) — no per-row fetches.
 *   - Local dev only (no Blob token, not on Vercel, NODE_ENV !== production):
 *     a JSON file at .data/unsubscribes.json (git-ignored).
 *   In production with no Blob token, recording fails loudly (never silently drops an opt-out).
 */

export type Source = "link" | "manual" | "one-click";
export const SOURCES: Source[] = ["link", "manual", "one-click"];

export interface OptOut {
  email: string;
  date: string; // ISO 8601
  source: Source;
}

const PREFIX = "unsubscribes/";
const LOCAL_FILE = path.join(process.cwd(), ".data", "unsubscribes.json");

export function normalizeEmail(raw: unknown): string {
  return typeof raw === "string" ? raw.trim().toLowerCase() : "";
}

export function isValidEmail(email: string): boolean {
  return email.length <= 254 && /^[^\s@<>()"',;:\\]+@[^\s@<>()"',;:\\]+\.[^\s@<>()"',;:\\]{2,}$/.test(email);
}

/** HMAC token for an email. Returns "" when UNSUB_SECRET is not set. */
export function tokenFor(email: string): string {
  const secret = process.env.UNSUB_SECRET;
  if (!secret) return "";
  return createHmac("sha256", secret).update(normalizeEmail(email)).digest("base64url");
}

export function verifyToken(email: string, token: unknown): boolean {
  if (typeof token !== "string" || !token) return false;
  const expected = tokenFor(email);
  if (!expected) return false;
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function blobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

function localAllowed(): boolean {
  return !blobConfigured() && !process.env.VERCEL && process.env.NODE_ENV !== "production";
}

const enc = (email: string) => Buffer.from(email, "utf8").toString("base64url");
const dec = (s: string) => Buffer.from(s, "base64url").toString("utf8");

/** Record an opt-out. Idempotent: the first record (date + source) is kept. */
export async function recordOptOut(rawEmail: string, source: Source): Promise<void> {
  const email = normalizeEmail(rawEmail);
  if (!isValidEmail(email)) throw new Error("invalid email");

  if (blobConfigured()) {
    const existing = await list({ prefix: `${PREFIX}${enc(email)}.`, limit: 1 });
    if (existing.blobs.length > 0) return;
    await put(`${PREFIX}${enc(email)}.${source}.json`, JSON.stringify({ email, source }), {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json",
    });
    return;
  }
  if (localAllowed()) {
    const all = await readLocal();
    if (!all.some((o) => o.email === email)) {
      all.push({ email, date: new Date().toISOString(), source });
      await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
      await fs.writeFile(LOCAL_FILE, JSON.stringify(all, null, 2));
    }
    return;
  }
  throw new Error("No durable store configured: set BLOB_READ_WRITE_TOKEN");
}

async function readLocal(): Promise<OptOut[]> {
  try {
    return JSON.parse(await fs.readFile(LOCAL_FILE, "utf8")) as OptOut[];
  } catch {
    return [];
  }
}

export async function listOptOuts(): Promise<OptOut[]> {
  if (blobConfigured()) {
    const out: OptOut[] = [];
    let cursor: string | undefined;
    do {
      const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
      for (const b of page.blobs) {
        const m = /^unsubscribes\/([A-Za-z0-9_-]+)\.(link|manual|one-click)\.json$/.exec(b.pathname);
        if (!m) continue;
        out.push({ email: dec(m[1]), date: new Date(b.uploadedAt).toISOString(), source: m[2] as Source });
      }
      cursor = page.hasMore ? page.cursor : undefined;
    } while (cursor);
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }
  if (localAllowed()) return readLocal();
  throw new Error("No durable store configured: set BLOB_READ_WRITE_TOKEN");
}

function csvCell(v: string): string {
  // Quote when needed, and neutralise spreadsheet formula injection.
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(rows: OptOut[]): string {
  return ["email,date,source", ...rows.map((r) => [r.email, r.date, r.source].map(csvCell).join(","))].join("\n") + "\n";
}
