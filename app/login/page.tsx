import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Log in — Builder House ’27" };

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back, builder." sub="Log in to your crew dashboard.">
      <LoginForm />
    </AuthShell>
  );
}
