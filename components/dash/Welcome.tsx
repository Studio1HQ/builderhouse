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
      <UserAvatar size={68} className="welcome-av" />
      <div className="welcome-tx">
        <h1 className="dp-title">{greet}, {name}.</h1>
        <p className="dp-sub">Everything for your Builder House 2027 mission, in one place.</p>
      </div>
    </div>
  );
}
