"use client";

import { useState } from "react";
import {
  CalendarClock,
  Camera,
  Flag,
  Image as ImageIcon,
  ListChecks,
  MapPinned,
  Plus,
  ScanSearch,
  Trees,
} from "lucide-react";
import { CoffeeButton } from "./CoffeeButton";

const TABS = [
  { id: "scan", label: "Escanear" },
  { id: "result", label: "Resultado" },
  { id: "crops", label: "Mis cosechas" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const BENEFITS = [
  { Icon: Camera, text: "Una foto, de cerca y con luz." },
  { Icon: ListChecks, text: "Consejos con ícono para hoy." },
  { Icon: MapPinned, text: "Cada foto queda en su parcela." },
];

const REVISIONES = [
  {
    plot: "LOTE DE ARRIBA",
    title: "Roya",
    meta: "hace 2 días · 82 %",
    chip: "ACTUAR",
    chipCls: "r4-chip-act",
    img: "/photos/r2/hoja-roya-800.webp",
  },
  {
    plot: "LA QUEBRADA",
    title: "Sana",
    meta: "hace 5 días · 91 %",
    chip: "SANA",
    chipCls: "r4-chip-ok",
    img: "/photos/r3/sana-800.webp",
  },
  {
    plot: "JUNTO AL CAMINO",
    title: "Minador",
    meta: "hace 1 semana · 74 %",
    chip: "VIGILAR",
    chipCls: "r4-chip-watch",
    img: "/photos/r3/minador-800.webp",
  },
];

const TIPS = [
  { Icon: ScanSearch, text: "Volteá la hoja y buscá polvo anaranjado." },
  { Icon: Flag, text: "Marcá la mata para volver a verla." },
  { Icon: Trees, text: "Revisá 10 matas alrededor y contá cuántas tienen manchas." },
];

const PARCELAS = [
  { variety: "CATURRA", name: "Lote de arriba", meta: "Última revisión: 3 dic · Roya", state: "is-act" },
  { variety: "BOURBON", name: "La quebrada", meta: "Última revisión: 1 dic · Sana", state: "is-ok" },
  { variety: "CATUAÍ", name: "Junto al camino", meta: "Última revisión: 28 nov · Minador", state: "is-watch" },
];

function ConfidenceRing() {
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <span className="r4-confidence">
      <svg width={64} height={64} viewBox="0 0 64 64" aria-hidden="true">
        <circle cx={32} cy={32} r={r} fill="none" stroke="var(--line)" strokeWidth={6} />
        <circle
          cx={32}
          cy={32}
          r={r}
          fill="none"
          stroke="var(--ink)"
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - 0.82)}
          transform="rotate(-90 32 32)"
        />
        <text x={32} y={37} textAnchor="middle" className="r4-confidence-num">
          82 %
        </text>
      </svg>
      seguridad
    </span>
  );
}

export function AppDemo() {
  const [tab, setTab] = useState<TabId>("scan");

  return (
    <section className="r4-section" aria-labelledby="r4-demo-title">
      <div className="r4-wrap r4-demo-grid">
        <div className="r4-demo-copy">
          <p className="r4-eyebrow">07 · ASÍ SE VE</p>
          <h2 id="r4-demo-title" className="r4-h2">
            Escaneá. Mirá. Actuá.
          </h2>
          <p className="r4-lead">El mismo recorrido, en el teléfono. Cambiá de pantalla.</p>
          <ul className="r4-demo-benefits">
            {BENEFITS.map(({ Icon, text }) => (
              <li key={text}>
                <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <CoffeeButton href="/app">Abrir la app</CoffeeButton>
        </div>
        <div className="r4-demo">
          <div className="r4-segmented" role="tablist" aria-label="Pantallas de ejemplo de la app">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`r4-demo-tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`r4-demo-panel-${t.id}`}
                className={tab === t.id ? "is-on" : ""}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="r4-phone">
            <div
              className="r4-screen"
              role="tabpanel"
              id="r4-demo-panel-scan"
              aria-labelledby="r4-demo-tab-scan"
              hidden={tab !== "scan"}
            >
              <p className="r4-screen-date">DOMINGO 6 DE DICIEMBRE</p>
              <p className="r4-screen-title">Hola, Emerson</p>
              <div className="r4-scan-cta">
                <span className="r4-scan-cta-icon">
                  <Camera size={28} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <strong>Escanear una hoja</strong>
                <span>Funciona sin señal</span>
              </div>
              <span className="r4-gallery-link">
                <ImageIcon size={18} strokeWidth={1.75} aria-hidden="true" />
                Subir una foto de la galería
              </span>
              <p className="r4-screen-eyebrow">ÚLTIMAS REVISIONES</p>
              {REVISIONES.map((r) => (
                <div key={r.plot} className="r4-row">
                  <span className="r4-row-thumb">
                    <img src={r.img} alt="" width={44} height={44} loading="lazy" decoding="async" />
                  </span>
                  <span className="r4-row-main">
                    <span className="r4-row-label">{r.plot}</span>
                    <span className="r4-row-title">{r.title}</span>
                    <span className="r4-row-meta">{r.meta}</span>
                  </span>
                  <span className={`r4-chip ${r.chipCls}`}>{r.chip}</span>
                </div>
              ))}
              <p className="r4-screen-eyebrow">
                TUS PARCELAS <span>3</span>
              </p>
              <div className="r4-row">
                <span className="r4-row-thumb">
                  <MapPinned size={20} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <span className="r4-row-main">
                  <span className="r4-row-label">FINCA EL MIRADOR</span>
                  <span className="r4-row-title">Lote de arriba</span>
                  <span className="r4-row-meta">Última revisión: 3 dic</span>
                </span>
              </div>
            </div>

            <div
              className="r4-screen"
              role="tabpanel"
              id="r4-demo-panel-result"
              aria-labelledby="r4-demo-tab-result"
              hidden={tab !== "result"}
            >
              <div className="r4-result-photo">
                <img
                  src="/photos/r2/hoja-roya-800.webp"
                  alt="Hoja de café con roya, ejemplo de resultado"
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                />
                <span className="r4-chip">LOTE DE ARRIBA</span>
              </div>
              <div className="r4-result-head">
                <div>
                  <p className="r4-screen-date">RESULTADO</p>
                  <p className="r4-result-name">Roya 82 %</p>
                </div>
                <ConfidenceRing />
              </div>
              <div className="r4-semaforo">
                <span className="r4-dots" aria-hidden="true">
                  <i />
                  <i />
                  <i className="is-act" />
                </span>
                <span className="r4-chip r4-chip-act">ACTUAR</span>
                <span className="r4-semaforo-text">Revisá de nuevo en 7 días</span>
              </div>
              <p className="r4-alts">También podría ser: Ojo pardo 11 %</p>
              <p className="r4-screen-eyebrow">
                QUÉ HACER HOY <span>3</span>
              </p>
              <div className="r4-tips">
                {TIPS.map(({ Icon, text }) => (
                  <div key={text} className="r4-tip">
                    <span className="r4-tip-icon">
                      <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
              <div className="r4-tip">
                <span className="r4-tip-icon">
                  <CalendarClock size={22} strokeWidth={1.75} aria-hidden="true" />
                </span>
                <p>Volvé a revisar en 7 días.</p>
              </div>
            </div>

            <div
              className="r4-screen"
              role="tabpanel"
              id="r4-demo-panel-crops"
              aria-labelledby="r4-demo-tab-crops"
              hidden={tab !== "crops"}
            >
              <p className="r4-screen-title">Mis cosechas</p>
              <p className="r4-screen-eyebrow">FINCA EL MIRADOR · 3 PARCELAS</p>
              {PARCELAS.map((p) => (
                <div key={p.name} className="r4-row">
                  <span className="r4-row-thumb">
                    <MapPinned size={20} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <span className="r4-row-main">
                    <span className="r4-row-label">{p.variety}</span>
                    <span className="r4-row-title">{p.name}</span>
                    <span className="r4-row-meta">{p.meta}</span>
                  </span>
                  <span className={`r4-dot-state ${p.state}`} aria-hidden="true" />
                </div>
              ))}
              <div className="r4-new-plot">
                <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                Nueva parcela
              </div>
              <p className="r4-screen-eyebrow">CHIMALTENANGO</p>
              <p className="r4-row-meta" style={{ marginTop: "10px" }}>
                9 revisiones entre octubre y diciembre de 2026. Datos inventados para este ejemplo.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
