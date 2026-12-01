import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import PartnerForm from "@/components/PartnerForm";

export const metadata: Metadata = {
  title: "Partner with Builder House",
  description: "Sponsor Builder House 2027, Kolkata's flagship hackathon by Studio1, or join as a chapter, community or event partner.",
  alternates: { canonical: "/partner" },
};

export default async function PartnerPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const { as } = await searchParams;
  return (
    <AuthShell wide title="Partner with Builder House." sub="Tell us about you. The Studio1 team replies within a few working days.">
      <PartnerForm initialKind={as ?? ""} />
    </AuthShell>
  );
}
