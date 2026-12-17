"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "../../brand/Logo";
import { CoffeeButton } from "./CoffeeButton";

export function Nav() {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = document.getElementById("r4-sentinel");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setStuck(!entry.isIntersecting);
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <header className={`r4-nav${stuck ? " is-stuck" : ""}`}>
      <div className="r4-nav-in">
        <Link href="/" className="r4-brand" aria-label="AgroAlerta, inicio">
          <Logo compact size={30} tone={stuck ? "light" : "dark"} priority />
        </Link>
        <nav className="r4-nav-links" aria-label="Secciones de la página">
          <a href="#como-funciona">Cómo funciona</a>
          <a href="#enfermedades">Enfermedades</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <span className="r4-nav-cta">
          <CoffeeButton href="#descargar" size="sm">
            Descargar
          </CoffeeButton>
        </span>
      </div>
    </header>
  );
}
