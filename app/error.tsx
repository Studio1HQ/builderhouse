"use client";

import Link from "next/link";
import { useEffect } from "react";
import SpaceScreen from "@/components/SpaceScreen";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <SpaceScreen code="ERR" title="Houston, we have a problem." body="Something went wrong on our side. Try again. If it keeps happening, head back home.">
      <button type="button" className="btn btn-primary" onClick={reset}>Try again</button>
      <Link href="/" prefetch={false} className="btn btn-glass">Back to Earth</Link>
    </SpaceScreen>
  );
}
