import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import { SignupForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Sign up — Builder House ’27" };

export default function SignupPage() {
  return (
    <AuthShell title="Join the crew." sub="Create your Builder House account. Registrations open soon.">
      <SignupForm />
    </AuthShell>
  );
}
