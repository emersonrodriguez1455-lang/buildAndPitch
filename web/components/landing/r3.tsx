"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Logo } from "../brand/Logo";

function reduced(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function PillNav() {
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const el = document.getElementById("r2-sentinel");
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting),
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <header className={stuck ? "r2-header is-stuck" : "r2-header"}>
      <div className="r2-header-in">
        <Link href="/" className="r2-brand" aria-label="AgroAlerta, inicio">
          <Logo size={32} />
          <span className="r2-brand-word">AgroAlerta</span>
        </Link>
        <nav className="r2-nav" aria-label="Secciones de la página">
          <a href="#como">Cómo funciona</a>
          <a href="#enfermedades">Enfermedades</a>
          <a href="#preguntas">Preguntas</a>
        </nav>
        <Link href="/app" className="btn-fill r2-header-cta" data-curtain>
          Abrir la app
        </Link>
      </div>
    </header>
  );
}

function formatCount(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
}

export function CountUp({
  value,
  prefix = "",
  suffix = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced() || !("IntersectionObserver" in window)) {
      setN(value);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setN(0);
        const start = performance.now();
        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / 900);
          const eased = 1 - (1 - p) * (1 - p) * (1 - p);
          setN(Math.round(value * eased));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value]);

  return (
    <span ref={ref}>
      {prefix}
      {formatCount(n)}
      {suffix}
    </span>
  );
}

const DEMO = ["scan", "result", "crops"] as const;
type DemoId = (typeof DEMO)[number];

const DEMO_LABEL: Record<DemoId, string> = {
  scan: "Escanear",
  result: "Resultado",
  crops: "Mis cosechas",
};

export function DemoTabs() {
  const [tab, setTab] = useState<DemoId>("scan");

  return (
    <div className="r2-demo">
      <div className="r2-demo-tabs" role="tablist" aria-label="Demo de la app">
        {DEMO.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`demo-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`demo-panel-${id}`}
            className={tab === id ? "is-on" : ""}
            onClick={() => setTab(id)}
          >
            {DEMO_LABEL[id]}
          </button>
        ))}
      </div>

      <div className="r2-phone" aria-live="polite">
        <div
          className="r2-screen r2-screen-scan"
          role="tabpanel"
          id="demo-panel-scan"
          aria-labelledby="demo-tab-scan"
          hidden={tab !== "scan"}
        >
          <img
            src="/photos/r2/hoja-roya-800.webp"
            alt="Hoja de café en el visor, ejemplo"
            width={800}
            height={600}
          />
          <span className="r2-viewfinder" aria-hidden="true" />
          <span className="bean-preview" aria-hidden="true">
            <svg viewBox="0 0 80 112" width="54" height="76">
              <ellipse cx="40" cy="56" rx="26" ry="46" fill="#fff" stroke="#f7f3ec" strokeWidth="3" />
              <path d="M40 16c-9 14 9 22 0 36s9 22 0 38" fill="none" stroke="#6b3f24" strokeWidth="3.5" strokeLinecap="round" />
            </svg>
          </span>
          <p className="r2-screen-float">Escanear una hoja</p>
        </div>

        <div
          className="r2-screen r2-screen-result"
          role="tabpanel"
          id="demo-panel-result"
          aria-labelledby="demo-tab-result"
          hidden={tab !== "result"}
        >
          <img
            src="/photos/r2/hoja-roya-800.webp"
            alt="Hoja de café con manchas de roya, ejemplo de resultado"
            width={800}
            height={600}
          />
          <div className="r2-screen-pad">
            <span className="r2-lights" aria-label="Semáforo: atención">
              <i className="r2-light r2-light-ok" />
              <i className="r2-light r2-light-warn is-on" />
              <i className="r2-light r2-light-danger" />
            </span>
            <p className="r2-screen-title">Parece roya · Revisá el envés.</p>
            <p className="r2-screen-note">Ejemplo ilustrativo.</p>
          </div>
        </div>

        <div
          className="r2-screen r2-screen-crops"
          role="tabpanel"
          id="demo-panel-crops"
          aria-labelledby="demo-tab-crops"
          hidden={tab !== "crops"}
        >
          <div className="r2-screen-pad">
            <p className="r2-screen-kicker">Ejemplo</p>
            <p className="r2-screen-heading">Este mes</p>
            <DemoBar label="Roya" width="33%" />
            <DemoBar label="Sanas" width="58%" />
            <DemoBar label="Otras" width="8%" />
            <p className="r2-screen-note">Datos de ejemplo. No son de una finca real.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DemoBar({ label, width }: { label: string; width: string }) {
  return (
    <div className="r2-bar-row">
      <span className="r2-bar-label">{label}</span>
      <span className="r2-bar-track">
        <i style={{ width }} />
      </span>
    </div>
  );
}
