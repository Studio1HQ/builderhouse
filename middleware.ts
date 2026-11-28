import { NextResponse, type NextRequest } from "next/server";
import { peekSession } from "@/lib/session";

// Fast gate for /dashboard: bounce visitors with no (or an expired) session cookie.
// The HMAC signature itself is verified server-side in app/dashboard/layout.tsx,
// so an edited/forged cookie still can't get in.
export function middleware(req: NextRequest) {
  if (peekSession(req.cookies.get("bh_session")?.value)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = `?next=${encodeURIComponent(req.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/dashboard", "/dashboard/:path*"] };
