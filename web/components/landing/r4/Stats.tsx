"use client";

import type { CSSProperties } from "react";
import { MaskReveal } from "./MaskReveal";
import { useInView } from "./useInView";

const ICO = "https://ico.org/documents/cy2012-13/ed-2157e-report-clr.pdf";
const ANACAFE =
  "https://www.anacafe.org/uploads/file/994322fc9be142579b05ddaea4c84e43/El-Cafetal-14.pdf";
const AVELINO = "https://link.springer.com/article/10.1007/s12571-015-0446-9";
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

function DotGrid({ hits }: { hits: number }) {
  return (
    <div className="r4-dotgrid" aria-hidden="true">
      {Array.from({ length: 100 }, (_, i) => {
        const hit = i < hits;
        const style = hit ? ({ "--i": i } as CSSProperties) : undefined;
        return <span key={i} className={`r4-dot${hit ? " is-hit" : ""}`} style={style} />;
      })}
    </div>
  );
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
            <p className="r4-stat-big r4-stat-big--sm">US$ 372 millones</p>
            <p>que Guatemala dejó de percibir por la roya en 2012-13 (estimación de Anacafé).</p>
            <a
              className="r4-src r4-src-light"
              href={ANACAFE}
              target="_blank"
              rel="noopener noreferrer"
            >
              Fuente: Anacafé, El Cafetal n.º 35
            </a>
          </article>

          <article className="glass r4-stat-card r4-stat-c">
            <div className="r4-stat-c-copy">
              <h3>Cuándo actuar</h3>
              <p>
                Cada punto es una hoja. Empezar el control al 5 % de hojas con manchas funcionó
                mejor que esperar al 10 %.
              </p>
              <a
                className="r4-src r4-src-light"
                href={AVELINO}
                target="_blank"
                rel="noopener noreferrer"
              >
                Fuente: Avelino et al. 2015
              </a>
              <a className="r4-src r4-src-light" href={UFV} target="_blank" rel="noopener noreferrer">
                Fuente: UFV/LOCUS
              </a>
            </div>
            <div className="r4-stat-c-chart">
              <div className="r4-thresholds">
                <figure className="r4-threshold">
                  <figcaption>Actuar con 5 hojas manchadas de cada 100</figcaption>
                  <DotGrid hits={5} />
                </figure>
                <figure className="r4-threshold">
                  <figcaption>Esperar a 10 de cada 100</figcaption>
                  <DotGrid hits={10} />
                </figure>
              </div>
            </div>
          </article>

          <article className="glass r4-stat-card r4-stat-d">
            <p className="r4-stat-big r4-stat-big--sm">+32 a +38 %</p>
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

