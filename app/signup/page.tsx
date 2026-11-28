import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import TeamSignup from "@/components/TeamSignup";

export const metadata: Metadata = { title: "Register your team", description: "Register your team for Builder House 2027, Kolkata's flagship hackathon by Studio1. Teams of 2–4." };

export default function SignupPage() {
  return (
    <AuthShell title="Register your team." sub="The team leader fills in the team, then each member, one step at a time.">
      <TeamSignup />
    </AuthShell>
  );
}
