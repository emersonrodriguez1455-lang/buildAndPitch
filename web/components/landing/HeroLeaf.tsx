"use client";

import { useEffect, useState } from "react";
import { Logo } from "../brand/Logo";

export function HeroLeaf() {
  const [move, setMove] = useState(false);
  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const net = nav.connection;
    const weak = reduce || net?.saveData || (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) || net?.effectiveType === "2g" || net?.effectiveType === "slow-2g";
    setMove(!weak);
  }, []);
  return (
    <div className={move ? "leaf-sway" : undefined} aria-hidden="true">
      <Logo size={148} />
    </div>
  );
}
