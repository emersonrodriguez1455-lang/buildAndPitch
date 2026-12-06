"use client";

import type { CSSProperties } from "react";
import { MaskReveal } from "./MaskReveal";
import { useInView } from "./useInView";

const ICO = "https://ico.org/documents/cy2012-13/ed-2157e-report-clr.pdf";
const FAO = "https://www.fao.org/plant-production-protection/about/en/";
const UFV = "https://locus.ufv.br/handle/123456789/1017";

const BARS = [
  { name: "Dominicana", value: 105500 },
  { name: "Honduras", value: 100000 },
  { name: "Guatemala", value: 75000, gt: true },
  { name: "Nicaragua", value: 32000 },
  { name: "Panamá", value: 30000 },
  { name: "Costa Rica", value: 14000 },
  { name: "El Salvador", value: 13444 },
  { name: "Jamaica", value: 3640 },
];

const MAX = 105500;

function format(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export function Stats() {
  const { ref, inView } = useInView<HTMLElement>(0.35);

  return (
    <section
      ref={ref}
      className={`r4-stats${inView ? " is-in" : ""}`}
      aria-labelledby="r4-stats-title"
    >
      <MaskReveal className="r4-stats-mask">
        <img
          className="r4-stats-photo"
          src="/photos/r3/ladera-dia-1920.webp"
          srcSet="/photos/r2/cafetal-ladera-800.webp 800w, /photos/r2/cafetal-ladera-1136.webp 1136w, /photos/r3/ladera-dia-1920.webp 1920w"
          sizes="100vw"
          alt=""
          width={1920}
          height={1440}
          loading="lazy"
          decoding="async"
        />
      </MaskReveal>
      <div className="r4-stats-veil" aria-hidden="true" />
      <div className="r4-wrap r4-stats-in">
        <div className="r4-head" style={{ marginBottom: 0 }}>
          <p className="r4-eyebrow">08 · LO QUE ESTÁ EN JUEGO</p>
          <h2 id="r4-stats-title" className="r4-h2">
            La roya no es solo una mancha.
          </h2>
        </div>
        <div className="r4-stats-grid">
          <article className="glass r4-stat-card r4-stat-a">
            <h3>Lo que perdió la región en 2012-13</h3>
            <p>Empleos perdidos por la roya, por país.</p>
            <div className="r4-bars">
              {BARS.map((bar, i) => {
                const style = {
                  "--bar-scale": (bar.value / MAX).toFixed(3),
                  "--bar-delay": `${i * 70}ms`,
                } as CSSProperties;
                return (
                  <div key={bar.name} className={`r4-bar${bar.gt ? " is-gt" : ""}`}>
                    <span className="r4-bar-label">{bar.name}</span>
                    <span className="r4-bar-track">
                      <span className="r4-bar-fill" style={style} />
                    </span>
                    <span className="r4-bar-value">{format(bar.value)}</span>
                  </div>
                );
              })}
            </div>
            <a className="r4-src r4-src-light" href={ICO} target="_blank" rel="noopener noreferrer">
              Fuente: ICO, informe ED 2157/13 (13 may 2013), datos PROMECAFE.
            </a>
          </article>

          <article className="glass r4-stat-card r4-stat-b">
            <p className="r4-stat-big">Hasta 40 %</p>
            <p>de la producción agrícola del mundo se pierde cada año por plagas y enfermedades.</p>
            <a className="r4-src r4-src-light" href={FAO} target="_blank" rel="noopener noreferrer">
              Fuente: FAO
            </a>
          </article>

          <article className="glass r4-stat-card r4-stat-c">
            <div className="r4-stat-c-copy">
              <h3>Actuar a tiempo</h3>
              <p className="r4-illustrative">ILUSTRATIVO, NO SON DATOS</p>
              <p>Empezar el control al 5 % de incidencia funcionó mejor que esperar al 10 %.</p>
              <a className="r4-src r4-src-light" href={UFV} target="_blank" rel="noopener noreferrer">
                Fuente: UFV/LOCUS
              </a>
            </div>
            <div className="r4-stat-c-chart">
              <svg
                className="r4-area"
                viewBox="0 0 320 140"
                preserveAspectRatio="none"
                role="img"
                aria-label="Curvas ilustrativas: actuar al 5 % de hojas baja el daño; esperar lo sube"
              >
                <path
                  className="r4-area-line r4-area-draw"
                  d="M8 34 C 70 44, 120 74, 180 96 S 280 118, 312 122"
                />
                <path
                  className="r4-area-line r4-area-line-late r4-area-draw"
                  d="M8 118 C 70 112, 120 96, 180 70 S 280 30, 312 18"
                />
              </svg>
              <div className="r4-area-legend">
                <span>
                  <i className="r4-key r4-key-solid" />
                  Si se actúa al 5 % de hojas
                </span>
                <span>
                  <i className="r4-key r4-key-dash" />
                  Si se espera
                </span>
              </div>
            </div>
          </article>

          <article className="glass r4-stat-card r4-stat-d">
            <p className="r4-stat-big">+32 % a +38 %</p>
            <p>más producción con control de la roya frente a no controlarla (ensayo de campo, Brasil).</p>
            <a className="r4-src r4-src-light" href={UFV} target="_blank" rel="noopener noreferrer">
              Fuente: UFV
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
