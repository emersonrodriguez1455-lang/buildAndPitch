"use client";

import { useState } from "react";
import Reveal from "./Reveal";

const STEPS = [
  {
    id: "foto",
    label: "Sacá la foto",
    note: "De cerca, con luz. El envés también cuenta.",
  },
  {
    id: "mancha",
    label: "Mirá la mancha",
    note: "Las cajas son un ejemplo. No son un diagnóstico.",
  },
  {
    id: "hoy",
    label: "Actuá hoy",
    note: "Tres pasos, en voz llana. No reemplaza al técnico.",
  },
] as const;

function CareIcon({ kind }: { kind: "water" | "prune" | "bottle" }) {
  const common = {
    width: 32,
    height: 32,
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (kind === "prune") {
    return (
      <svg {...common}>
        <circle cx="9" cy="23" r="3.5" />
        <circle cx="23" cy="23" r="3.5" />
        <path d="M12.2 20.2 23 6M19.8 20.2 9 6" />
      </svg>
    );
  }
  if (kind === "bottle") {
    return (
      <svg {...common}>
        <path d="M13 8h6l1 3H12l1-3z" />
        <path d="M12 11h8l1.2 14.2a2 2 0 0 1-2 2.2h-6.4a2 2 0 0 1-2-2.2L12 11z" />
        <path d="M16 4v4M12.5 17h7" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M6 14h12l-1.4 11H7.4L6 14z" />
      <path d="M18 15.5c2.2-1 4.4-1 6.2.2M20.2 13.2c1.6-.6 3.2-.5 4.6.4" />
      <path d="M9 14V10a3.2 3.2 0 0 1 6.4 0" />
      <path d="M6 16.5H3.8a2.4 2.4 0 0 0 0 4.8H6.4" />
    </svg>
  );
}

const ACTS: { kind: "water" | "prune" | "bottle"; title: string; text: string }[] = [
  {
    kind: "water",
    title: "Regadera",
    text: "Mirá si la hoja está seca o empapada antes de decidir.",
  },
  {
    kind: "prune",
    title: "Poda",
    text: "Marcá la mata y volvé a la misma en unos días.",
  },
  {
    kind: "bottle",
    title: "Fungicida",
    text: "Si hay muchas así, hablá con el técnico antes de echar algo.",
  },
];

export default function HowItWorks() {
  const [step, setStep] = useState(0);
  const current = STEPS[step];

  return (
    <Reveal as="section" id="como" className="r2-como" ariaLabel="Cómo funciona">
      <div className="r2-wrap r2-como-grid">
        <div className="r2-como-copy">
          <h2>Cómo funciona.</h2>
          <p className="r2-lead">
            Tres pasos en el teléfono. Sin cuenta. La foto se queda con vos.
          </p>
          <div className="r2-tabs" role="tablist" aria-label="Pasos">
            {STEPS.map((item, index) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`como-tab-${item.id}`}
                aria-selected={step === index}
                aria-controls={`como-panel-${item.id}`}
                className={step === index ? "r2-tab is-on" : "r2-tab"}
                onClick={() => setStep(index)}
              >
                <span className="r2-tab-num">0{index + 1}</span>
                {item.label}
              </button>
            ))}
          </div>
          <p className="r2-how-note">{current.note}</p>
        </div>

        <div
          className="r2-how-visual"
          role="tabpanel"
          id={`como-panel-${current.id}`}
          aria-labelledby={`como-tab-${current.id}`}
        >
          {step === 0 ? (
            <figure className="r2-how-frame">
              <img
                src="/photos/r2/hoja-roya-800.webp"
                alt="Hoja de café de cerca, lista para la foto"
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
              />
              <span className="r2-viewfinder" aria-hidden="true" />
              <figcaption>Una hoja, de cerca, con luz.</figcaption>
            </figure>
          ) : null}

          {step === 1 ? (
            <figure className="r2-how-frame r2-how-detect">
              <img
                src="/photos/r2/hoja-roya-800.webp"
                alt="La misma hoja con cajas de ejemplo sobre las manchas"
                width={800}
                height={600}
                decoding="async"
              />
              <span className="r2-scan" aria-hidden="true" />
              <span className="r2-box r2-box-a">
                <span className="r2-box-tag">Roya · ejemplo</span>
              </span>
              <span className="r2-box r2-box-b">
                <span className="r2-box-tag">Envés</span>
              </span>
              <figcaption>Imagen de ejemplo. Las cajas son ilustrativas.</figcaption>
            </figure>
          ) : null}

          {step === 2 ? (
            <ol className="r2-how-acts">
              {ACTS.map((act) => (
                <li key={act.kind}>
                  <span className="r2-how-icon">
                    <CareIcon kind={act.kind} />
                  </span>
                  <span>
                    <strong>{act.title}</strong>
                    <span>{act.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </Reveal>
  );
}
