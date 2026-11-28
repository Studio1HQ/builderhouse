import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import TeamSignup from "@/components/TeamSignup";

export const metadata: Metadata = { title: "Register your team", description: "Register your team for Builder House 2027, Kolkata's flagship hackathon by Studio1. Teams of 2–4." };

export default function SignupPage() {
  return (
    <AuthShell title="Register your team." sub="The team leader registers for everyone: team details, your details, then your teammates. Tracks are chosen on hackathon day, when you submit your project.">
      <TeamSignup />
    </AuthShell>
  );
}
