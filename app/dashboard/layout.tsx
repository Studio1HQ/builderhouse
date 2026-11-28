import type { Metadata } from "next";
import DashShell from "@/components/dash/DashShell";
import { DEMO_EMAIL, DEMO_FULLNAME } from "@/lib/demoAuth";
import "./dashboard.css";
import "./flipbook.css";

export const metadata: Metadata = { title: "Dashboard — Builder House ’27" };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashShell name={DEMO_FULLNAME} email={DEMO_EMAIL}>{children}</DashShell>;
}
