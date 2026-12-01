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
    <AuthShell title="Partner with Builder House." sub="Sponsors, chapter partners, partners and community partners: tell us about you, and someone from the Studio1 team will reply within a few working days.">
      <PartnerForm initialKind={as ?? ""} />
    </AuthShell>
  );
}
