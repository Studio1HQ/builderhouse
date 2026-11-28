import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";
import { DEMO_LOGIN } from "@/lib/demoAuth";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back, builder." sub="Log in to your crew dashboard.">
      <LoginForm demo={DEMO_LOGIN} />
    </AuthShell>
  );
}
