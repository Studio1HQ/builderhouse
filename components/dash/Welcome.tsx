"use client";

import { useEffect, useState } from "react";
import UserAvatar from "@/components/dash/UserAvatar";

export default function Welcome({ name }: { name: string }) {
  // greeting depends on the visitor's clock, so set it after mount (no hydration mismatch)
  const [greet, setGreet] = useState("Welcome");
  useEffect(() => {
    const h = new Date().getHours();
    setGreet(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
  }, []);
  return (
    <div className="welcome">
      <UserAvatar size={56} className="welcome-av" />
      <div>
        <h1 className="dp-title">{greet}, {name}.</h1>
        <p className="dp-sub">Builder House 2027 by Studio1 · Pre-launch. Here&apos;s everything for your mission.</p>
      </div>
    </div>
  );
}
