import Link from "next/link";
import { GUIAS } from "../../../lib/guias";

const SLUGS = new Set(GUIAS.map((g) => g.slug));

const DISEASES: {
  name: string;
  line: string;
  src: string;
  alt: string;
  credit: string;
  slug?: string;
}[] = [
  {
    name: "Roya",
    line: "Polvo anaranjado en el envés de la hoja.",
    src: "/photos/r2/hoja-roya-800.webp",
    alt: "Hoja de café con manchas de roya",
    credit: "Foto: Smartse, CC BY-SA 3.0",
    slug: "roya-del-cafe",
  },
  {
    name: "Ojo pardo",
    line: "Mancha redonda, a veces con centro claro.",
    src: "/photos/r3/ojo-pardo-800.webp",
    alt: "Hoja de café con una mancha redonda de ojo pardo",
    credit: "Foto: Ernani Zimmermann, CC BY-SA 4.0",
    slug: "ojo-de-gallo",
  },
  {
    name: "Phoma",
    line: "Se mira en los brotes nuevos, con frío y viento.",
    src: "/photos/r3/phoma-800.webp",
    alt: "Planta de café con daño de phoma en una hoja",
    credit: "Foto: Victor M. Vicente Selvas, CC BY-SA 4.0",
  },
  {
    name: "Manchas de la cereza",
    line: "Manchas oscuras en hojas y en cerezas cercanas.",
    src: "/photos/r3/manchas-800.webp",
    alt: "Cerezas de café con manchas de baya",
    credit: "Foto: Scot Nelson, CC0",
  },
  {
    name: "Minador",
    line: "Caminitos claros dentro de la hoja.",
    src: "/photos/r3/minador-800.webp",
    alt: "Mina de Leucoptera coffeella en una hoja",
    credit: "Foto: B. Phalan, CC BY 4.0",
  },
  {
    name: "Ácaro rojo",
    line: "Hojas bronceadas en época seca. La foto es sobre acebo, no café.",
    src: "/photos/r3/acaro-800.webp",
    alt: "Ácaro rojo sobre una hoja de acebo, no de café",
    credit: "Foto: Tracy Wootten, CC BY 3.0 US",
  },
];

export function Diseases() {
  return (
    <section id="enfermedades" className="r4-section" aria-labelledby="r4-diseases-title">
      <div className="r4-wrap">
        <div className="r4-head">
          <p className="r4-eyebrow">06 · QUÉ PUEDE DETECTAR</p>
          <h2 id="r4-diseases-title" className="r4-h2">
            Seis problemas que se ven en la hoja.
          </h2>
        </div>
        <div className="r4-diseases">
          {DISEASES.map((d) => (
            <article key={d.name} className="r4-disease">
              <img
                src={d.src}
                srcSet={`${d.src} 800w`}
                sizes="(min-width: 1024px) 400px, 78vw"
                alt={d.alt}
                title={d.credit}
                width={800}
                height={600}
                loading="lazy"
                decoding="async"
              />
              <h3>{d.name}</h3>
              <p>{d.line}</p>
              <p className="r4-note">{d.credit}</p>
              {d.slug && SLUGS.has(d.slug) ? (
                <Link className="r4-disease-link" href={`/guias/${d.slug}`}>
                  Ver guía
                </Link>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
