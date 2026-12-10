import { NextResponse, type NextRequest } from "next/server";

/**
 * POST /unsubscribe (the browser form and RFC 8058 one-click, which both post to
 * the same URL as the page) is handled by the route at /api/unsubscribe. A page
 * and a route handler can't share a path, so rewrite POSTs here. The query string
 * (e, t) is kept; the request body and method are untouched.
 */
export function middleware(req: NextRequest) {
  if (req.method === "POST") {
    const url = req.nextUrl.clone();
    url.pathname = "/api/unsubscribe";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/unsubscribe"] };
