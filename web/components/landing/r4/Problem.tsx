import { CountUp } from "./CountUp";
import { MaskReveal } from "./MaskReveal";

const ANACAFE =
  "https://www.anacafe.org/uploads/file/994322fc9be142579b05ddaea4c84e43/El-Cafetal-14.pdf";

const FIGURES = [
  { value: 70, suffix: " %", label: "de los cafetales con roya (2012)" },
  { value: 700000, suffix: "", label: "quintales que no se produjeron" },
  { value: 71527, suffix: "", label: "empleos perdidos (estimación)" },
];

export function Problem() {
  return (
    <section className="r4-section" aria-labelledby="r4-problem-title">
      <div className="r4-wrap">
        <div className="r4-problem-grid">
          <div className="r4-problem-copy">
            <p className="r4-eyebrow">01 · EL PROBLEMA</p>
            <h2 id="r4-problem-title" className="r4-h2">
              En 2012 la roya llegó al 70 % de los cafetales de Guatemala.
            </h2>
            <p className="r4-lead">
              Se dejaron de producir 700 000 quintales de café y se perdieron más de 70 000 empleos. La
              mayoría de quienes siembran café en el país son pequeños productores.
            </p>
          </div>
          <div className="r4-figures">
            {FIGURES.map((f) => (
              <div key={f.label} className="r4-figure">
                <p className="r4-figure-num">
                  <CountUp value={f.value} suffix={f.suffix} />
                </p>
                <p className="r4-figure-label">{f.label}</p>
                <a className="r4-src" href={ANACAFE} target="_blank" rel="noopener noreferrer">
                  Anacafé, El Cafetal n.º 35
                </a>
              </div>
            ))}
          </div>
        </div>
        <div className="r4-problem-band">
          <MaskReveal>
            <img
              src="/photos/r2/cosecha-1920.webp"
              srcSet="/photos/r2/cosecha-640.webp 640w, /photos/r2/cosecha-960.webp 960w, /photos/r2/cosecha-1920.webp 1920w"
              sizes="(min-width: 1024px) 1248px, 100vw"
              alt="Caficultor cortando cerezas de café en la ladera"
              width={1920}
              height={1280}
              loading="lazy"
              decoding="async"
            />
          </MaskReveal>
          <p className="r4-caption">Detrás de cada quintal hay familias que viven del café.</p>
        </div>
      </div>
    </section>
  );
}
