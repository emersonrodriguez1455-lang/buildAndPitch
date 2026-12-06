import { Check, Minus } from "lucide-react";
import { TextReveal } from "./TextReveal";

const SI = [
  "Te dice qué puede tener la hoja y con cuánta seguridad.",
  "Te da consejos concretos de qué hacer hoy.",
  "Te recuerda volver a revisar la misma parcela.",
  "Te avisa cuándo es importante traer a un experto.",
];

const NO = [
  "No cura la roya ni reemplaza al técnico.",
  "No receta químicos ni dosis.",
  "No marca dónde está cada mancha: revisa la hoja completa.",
];

export function WhatItDoes() {
  return (
    <section className="r4-section" aria-labelledby="r4-does-title">
      <div className="r4-wrap">
        <div className="r4-head">
          <p className="r4-eyebrow">03 · QUÉ HACE</p>
          <h2 id="r4-does-title" className="r4-h2">
            Qué hace y qué no.
          </h2>
        </div>
        <div className="r4-does">
          <div className="r4-does-col">
            <h3>
              <Check size={18} strokeWidth={1.75} aria-hidden="true" />
              Sí hace
            </h3>
            <ul>
              {SI.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="r4-does-col">
            <h3>
              <Minus size={18} strokeWidth={1.75} aria-hidden="true" />
              No hace
            </h3>
            <ul>
              {NO.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <div className="r4-save">
          <p className="r4-big-line">
            <TextReveal text="Detectar a tiempo puede salvar tu cosecha." />
          </p>
          <div>
            <p className="r4-big-note">
              La roya se controla mejor si se actúa cuando apenas el 5 % de las hojas tiene manchas.
            </p>
            <p className="r4-note" style={{ marginTop: "8px" }}>
              Fuente:{" "}
              <a
                className="r4-src"
                href="https://link.springer.com/article/10.1007/s12571-015-0446-9"
                target="_blank"
                rel="noopener noreferrer"
              >
                Avelino et al. 2015, Food Security
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
