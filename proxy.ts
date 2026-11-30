import { NextResponse, type NextRequest } from "next/server";
import { getAuth } from "@/lib/auth/server";
import { peekSession } from "@/lib/session";
import { DEMO_LOGIN_ENABLED } from "@/lib/demoAuth";

// Dashboard gate. A Neon Auth session is checked (and refreshed) by Neon's middleware;
// the demo-login cookie is let through here and fully verified in app/dashboard/layout.tsx.
let neon: ((req: NextRequest) => Promise<Response>) | null = null; // created on first request

export default async function proxy(req: NextRequest) {
  if (DEMO_LOGIN_ENABLED && peekSession(req.cookies.get("bh_session")?.value)) return NextResponse.next();
  neon ??= getAuth().middleware({ loginUrl: "/login" }) as (req: NextRequest) => Promise<Response>;
  return neon(req);
}

export const config = { matcher: ["/dashboard", "/dashboard/:path*"] };
