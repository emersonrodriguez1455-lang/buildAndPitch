"use client";

import type { CSSProperties } from "react";
import { Check } from "lucide-react";

type Phase = 1 | 2 | 3;

const PHASES: { title: string; sub?: string }[] = [
  { title: "Preparando la foto", sub: "Ajustando luz y tamaño" },
  { title: "Revisando la hoja", sub: "El modelo corre en tu teléfono" },
  { title: "Preparando consejos" },
];

const LEVEL: Record<Phase, number> = { 1: 30, 2: 75, 3: 100 };

/**
 * Grano de café que se llena por fases (SPEC-R4 §A3).
 * Técnica de ola: uiverse abuayaan01 (MIT) — un cuadro redondeado del color del fondo gira sobre el líquido.
 * Solo anima transform/opacity; con reduced-motion el nivel cambia sin transición.
 */
export function BeanLoader({ phase, done, slow }: { phase: Phase; done?: boolean; slow?: boolean }) {
  const level = done ? 100 : LEVEL[phase];
  const current = PHASES[phase - 1];
  return (
    <div className="aa4-beanload" role="status" aria-live="polite">
      <div
        className={`aa4-bean p${phase}${done ? " is-ripe" : ""}${slow ? " is-slow" : ""}`}
        style={{ "--lvl": level } as CSSProperties}
        aria-hidden
      >
        <div className="aa4-bean-body">
          <div className="aa4-bean-liquid">
            <span className="aa4-bean-wave" />
            <span className="aa4-bean-wave is-back" />
          </div>
          <span className="aa4-bean-shine" />
        </div>
        <svg className="aa4-bean-line" viewBox="0 0 96 128" fill="none">
          <ellipse cx="48" cy="64" rx="45" ry="61" />
          <path d="M50 9c-15 14-17 30-7 47s10 36-6 63" />
        </svg>
      </div>

      <div className="aa4-beanload-text">
        <p className="aa4-beanload-title">{done ? "Listo" : current.title}</p>
        <p className="aa4-beanload-sub">
          {slow && phase === 2 ? "Sigue revisando… no cerrés la app" : done ? "Abriendo tu resultado" : current.sub ?? "Ya casi"}
        </p>
        <ol className="aa4-beanload-steps">
          {PHASES.map((p, i) => {
            const n = (i + 1) as Phase;
            const state = done || n < phase ? "done" : n === phase ? "now" : "next";
            return (
              <li key={p.title} className={`is-${state}`}>
                <span className="aa4-step-dot">{state === "done" ? <Check size={14} strokeWidth={2.5} /> : null}</span>
                {p.title}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
