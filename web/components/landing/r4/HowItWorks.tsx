"use client";

import { useEffect, useRef, useState } from "react";

const STEPS = [
  {
    title: "Tomá la foto",
    text: "Una hoja, de cerca y con luz. Si es la primera vez, la app te guía.",
    src: "/photos/r3/sana-800.webp",
    srcSet: "/photos/r3/sana-800.webp 800w",
    alt: "Hojas verdes de cafeto, sin manchas visibles",
  },
  {
    title: "La app la revisa",
    text: "El modelo corre en tu teléfono. Sin señal también funciona.",
    src: "/photos/r2/hoja-roya-1400.webp",
    srcSet: "/photos/r2/hoja-roya-800.webp 800w, /photos/r2/hoja-roya-1400.webp 1400w",
    alt: "Hoja de café con manchas de roya, sostenida con la mano",
  },
  {
    title: "Hacé lo que te dice",
    text: "Consejos claros para hoy y cuándo volver a revisar. Si es grave, te dice que traigas a un experto.",
    src: "/photos/r4/app-resultado-640.webp",
    srcSet: "/photos/r4/app-resultado-640.webp 640w",
    alt: "Pantalla de resultado de AgroAlerta: roya 82 %, actuar, con consejos (ejemplo)",
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const stepsRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const root = stepsRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>("[data-step]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.step ?? "0");
            setActive(index);
          }
        }
      },
      { rootMargin: "-50% 0px -50% 0px", threshold: 0 }
    );
    items.forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, []);

  return (
    <section id="como-funciona" className="r4-section" aria-labelledby="r4-how-title">
      <div className="r4-wrap">
        <div className="r4-head">
          <p className="r4-eyebrow">04 · CÓMO FUNCIONA</p>
          <h2 id="r4-how-title" className="r4-h2">
            Tres pasos, en tu teléfono.
          </h2>
        </div>
        <div className="r4-how-grid">
          <ol className="r4-steps" ref={stepsRef}>
            {STEPS.map((step, i) => (
              <li
                key={step.title}
                data-step={i}
                className={`r4-step${active === i ? " is-active" : ""}`}
              >
                <span className="r4-step-dot" aria-hidden="true">
                  {i + 1}
                </span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                  <img
                    className={`r4-step-photo${i === 2 ? " r4-step-photo--result" : ""}`}
                    src={step.src}
                    srcSet={step.srcSet}
                    sizes="(max-width: 1023px) min(100vw, 420px), 0px"
                    alt={step.alt}
                    width={i === 2 ? 640 : 800}
                    height={i === 2 ? 800 : 1000}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </li>
            ))}
          </ol>
          <div className="r4-how-photo" aria-hidden="true">
            <div className="r4-how-photo-sticky">
              {STEPS.map((step, i) => (
                <img
                  key={step.title}
                  className={active === i ? "is-active" : ""}
                  src={step.src}
                  srcSet={step.srcSet}
                  sizes="(min-width: 1024px) 600px, 100vw"
                  alt=""
                  width={i === 2 ? 640 : 800}
                  height={i === 2 ? 800 : 1000}
                  loading="lazy"
                  decoding="async"
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
