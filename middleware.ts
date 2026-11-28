import { NextResponse, type NextRequest } from "next/server";
import { verifySession } from "@/lib/session";

// Dashboard is for signed-in crew only. The session cookie is HMAC-signed
// (lib/session.ts), so it can't be forged by editing cookies in DevTools.
export async function middleware(req: NextRequest) {
  if (await verifySession(req.cookies.get("bh_session")?.value)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/dashboard", "/dashboard/:path*"] };
