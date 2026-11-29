import Link from "next/link";
import SpaceScreen from "@/components/SpaceScreen";

export default function NotFound() {
  return (
    <SpaceScreen code="404" title="Lost in space." body="This page drifted out of orbit. Let's get you back to the house.">
      <Link href="/" prefetch={false} className="btn btn-primary">Back to Earth</Link>
      <Link href="/#faq" className="btn btn-glass">Read the FAQ</Link>
    </SpaceScreen>
  );
}
