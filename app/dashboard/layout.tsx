import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashShell from "@/components/dash/DashShell";
import { DEMO_EMAIL, DEMO_FULLNAME, SESSION_COOKIE } from "@/lib/demoAuth";
import { verifySession } from "@/lib/session";
import "./dashboard.css";
import "./flipbook.css";

export const metadata: Metadata = { title: "Dashboard — Builder House ’27", robots: { index: false, follow: false } };

// Full signature check runs here, in the same Node runtime that signs the cookie
// (app/api/login), so the two can never disagree about SESSION_SECRET.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) redirect("/login?next=/dashboard");
  return <DashShell name={DEMO_FULLNAME} email={DEMO_EMAIL}>{children}</DashShell>;
}
