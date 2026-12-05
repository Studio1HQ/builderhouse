import { NextResponse } from "next/server";
import { REGISTER_URL } from "@/lib/launch";

/** No sign up page here: forwards to Builder House on the platform when registrations are open, else to the waitlist. */
export function GET(req: Request) {
  return NextResponse.redirect(new URL(REGISTER_URL, req.url), 307);
}
