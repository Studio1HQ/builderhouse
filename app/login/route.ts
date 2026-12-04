import { NextResponse } from "next/server";
import { LOGIN_URL } from "@/lib/launch";

/** No log in page here: forwards to the platform's log in when registrations are open, else to the waitlist. */
export function GET(req: Request) {
  return NextResponse.redirect(new URL(LOGIN_URL, req.url), 307);
}
