import { timingSafeEqual } from "node:crypto";
import { listOptOuts, toCsv } from "@/lib/unsub";

export const dynamic = "force-dynamic";

/** GET /api/unsubscribes — CSV (email,date,source). Authorization: Bearer <UNSUB_LIST_TOKEN>. */
export async function GET(req: Request) {
  const expected = process.env.UNSUB_LIST_TOKEN;
  if (!expected) return new Response("UNSUB_LIST_TOKEN is not configured", { status: 503 });
  const got = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
  const a = Buffer.from(got);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return new Response("Unauthorized", { status: 401, headers: { "WWW-Authenticate": "Bearer" } });
  }
  try {
    return new Response(toCsv(await listOptOuts()), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("unsubscribes: list failed", err);
    return new Response("Store error", { status: 500 });
  }
}
