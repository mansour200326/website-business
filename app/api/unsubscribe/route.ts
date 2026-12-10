import { NextResponse } from "next/server";
import { isValidEmail, normalizeEmail, recordOptOut, verifyToken, type Source } from "@/lib/unsub";

export const dynamic = "force-dynamic";

/**
 * Receives POST /unsubscribe (rewritten here by middleware.ts).
 *  - RFC 8058 one-click: body "List-Unsubscribe=One-Click", e and t in the query string.
 *  - Browser form: fields e (email) and optional t.
 * Source: one-click | link (valid token for that exact email) | manual (no/invalid token).
 */
export async function POST(req: Request) {
  const url = new URL(req.url);
  let body = new URLSearchParams();
  try {
    const text = await req.text();
    if (text.length < 4096) body = new URLSearchParams(text);
  } catch {
    /* empty body */
  }
  const oneClick = body.get("List-Unsubscribe") === "One-Click";
  const email = normalizeEmail(body.get("e") || url.searchParams.get("e"));
  const token = body.get("t") || url.searchParams.get("t") || "";
  const wantsPage = !oneClick && (req.headers.get("accept") || "").includes("text/html");

  const fail = (code: string, status: number) =>
    wantsPage
      ? NextResponse.redirect(new URL(`/unsubscribe?error=${code}`, req.url), 303)
      : NextResponse.json({ ok: false, error: code }, { status });

  if (!isValidEmail(email)) return fail("email", 400);

  const source: Source = oneClick ? "one-click" : verifyToken(email, token) ? "link" : "manual";
  try {
    await recordOptOut(email, source);
  } catch (err) {
    console.error("unsubscribe: could not record opt-out", err);
    return fail("server", 500);
  }
  if (wantsPage) {
    return NextResponse.redirect(new URL(`/unsubscribe?done=1&e=${encodeURIComponent(email)}`, req.url), 303);
  }
  return NextResponse.json({ ok: true });
}
