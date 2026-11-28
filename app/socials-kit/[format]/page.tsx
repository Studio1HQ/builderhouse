import { notFound } from "next/navigation";
import SocialArt from "@/components/socials/SocialArt";
import { FORMATS, type Format } from "@/lib/socials";
import "../socials.css";

// Render surface for the social media kit (see scripts/render-socials.mjs). Not indexed by search engines.
export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function SocialsKit({ params }: { params: Promise<{ format: string }> }) {
  const { format } = await params;
  if (!(format in FORMATS)) notFound();
  return <SocialArt format={format as Format} />;
}
