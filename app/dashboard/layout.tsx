import type { Metadata } from "next";
import { redirect } from "next/navigation";
import DashShell from "@/components/dash/DashShell";
import { currentUser } from "@/lib/currentUser";
import "./dashboard.css";
import "./flipbook.css";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic"; // per-user, never prerendered

// Signed-in check runs here on the server: a Neon Auth session, or the signed demo-login cookie.
export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) redirect("/login?next=/dashboard");
  return <DashShell name={user.name} email={user.email}>{children}</DashShell>;
}
