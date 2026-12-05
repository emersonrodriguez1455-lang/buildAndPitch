import type { Metadata } from "next";
import Link from "next/link";
import { GUIAS } from "../lib/guias";
import { Reveal } from "../components/landing/Reveal";
import "./landing.css";
import { Instrument_Serif, IBM_Plex_Mono } from "next/font/google";

const serif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--f-serif",
  display: "swap",
});

const mono = IBM_Plex_Mono({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--f-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgroAlerta AI · Mirá la hoja. Cuidá el café.",
  alternates: { canonical: "/" },
  description:
    "Tomá una foto de la hoja de café y AgroAlerta AI te orienta sobre roya y otras enfermedades, con o sin señal. Sin cuenta, hecho en Guatemala.",
  keywords: [
    "roya del café",
    "Hemileia vastatrix",
    "diagnóstico de hojas de café",
    "café Guatemala",
    "agricultura",
    "AgroAlerta",
  ],
  openGraph: {
    title: "AgroAlerta AI · Mirá la hoja. Cuidá el café.",
    description:
      "Una foto de la hoja de café y una orientación clara en tu teléfono, también sin señal. Hecho en la UVG, Guatemala.",
    locale: "es_GT",
    type: "website",
    url: "https://agroalerta.vercel.app",
    siteName: "AgroAlerta AI",
  },
  twitter: {
    card: "summary_large_image",
    title: "AgroAlerta AI · Mirá la hoja. Cuidá el café.",
    description:
      "Orientación sobre roya y otras enfermedades del café desde una foto, también sin señal.",
  },
  robots: { index: true, follow: true },
};

const faq: ReadonlyArray<readonly [string, string]> = [
  [
    "¿Funciona sin internet?",
    "Sí. La primera vez se baja el modelo (unos 48 MB). Después la foto se revisa en el teléfono, sin señal. Si tu teléfono es justo, la foto espera y se revisa al volver la red.",
  ],
  [
    "¿Es un diagnóstico de laboratorio?",
    "No. Es una orientación para mirar la mata y llamar al técnico.",
  ],
  [
    "¿Dónde quedan mis fotos?",
    "En tu teléfono, junto con el historial. No hay cuenta y el servidor no arma tu historial. Podés sacar un respaldo en Ajustes.",
  ],
  [
    "¿Detecta la broca?",
    "No. La broca vive en el grano y esta herramienta mira hojas. Para la broca, revisá la guía y hablá con tu técnico.",
  ],
  [
    "¿Qué modelo usa?",
    "ConvNeXt-Small en versión int8 (unos 48 MB) en el teléfono, y el mismo modelo en el servidor como segunda opinión cuando hay señal. Licencia CC-BY-4.0, crédito a Multi-crop disease models, IXR.",
  ],
  [
    "¿Cuesta algo?",
    "No publicamos precios en esta página.",
  ],
];

const clases = [
  {
    src: "/photos/roya.webp",
    width: 900,
    height: 675,
    plate: "IV.a",
    name: "Roya",
    alt: "Envés de una hoja de café cubierto de polvo amarillo-anaranjado de roya",
    note: "Polvo amarillo-anaranjado en el envés de la hoja.",
  },
  {
    src: "/photos/ojo-pardo.webp",
    width: 900,
    height: 1200,
    plate: "IV.b",
    name: "Ojo pardo",
    alt: "Hoja de café con manchas de ojo pardo o cercospora",
    note: "Manchas redondas con centro claro y borde oscuro.",
  },
  {
    src: "/photos/phoma.webp",
    width: 900,
    height: 799,
    plate: "IV.c",
    name: "Phoma",
    alt: "Hoja de café con daño por phoma en los bordes",
    note: "Daño oscuro que suele entrar por el borde de la hoja.",
  },
  {
    src: "/photos/manchas.webp",
    width: 900,
    height: 1200,
    plate: "IV.d",
    name: "Manchas en cereza",
    alt: "Cerezas de café con manchas oscuras en la piel",
    note: "Manchas oscuras en el fruto; mirá también las hojas.",
  },
] as const;

const ficha: ReadonlyArray<readonly [string, string]> = [
  [
    "Modelo",
    "ConvNeXt-Small int8 (~48 MB) en el teléfono; segunda opinión en servidor con señal.",
  ],
  ["Clases", "7 clases de hoja."],
  [
    "Precisión reportada",
    "94.7% por los autores en su propio set; AgroAlerta no repitió la prueba. Cercospora casi no se reconoce.",
  ],
  ["Privacidad", "Fotos e historial en tu teléfono, sin cuenta."],
  ["Licencia del modelo", "CC-BY-4.0 · Multi-crop disease models, IXR."],
  ["Paper de contexto", "DOI 10.3390/s24248018."],
  ["Idioma", "Español."],
  ["Precio", "No publicamos precios."],
];

function LeafMark() {
  return (
    <svg
      className="leaf"
      width="26"
      height="26"
      viewBox="0 0 26 26"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M22.5 3.5C12 3.5 5.2 8.2 4.4 15.4c-.3 2.7.8 5 2.6 6.3 6.9 1 13.6-3.4 15-10.4.4-2.2.5-4.9.5-7.8Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path
        d="M3 23C7.5 15.5 13 10.5 20 6.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M9.5 16.5c.2-2 .8-3.7 1.7-5.2M13.5 12.6c2 .1 3.6-.1 5-.6"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: "AgroAlerta AI",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Android, navegador",
        inLanguage: "es-GT",
        url: "https://agroalerta.vercel.app",
        description:
          "Orientación sobre roya y otras enfermedades del café a partir de una foto de la hoja, también sin señal.",
        offers: { "@type": "Offer", price: "0", priceCurrency: "GTQ" },
      },
      {
        "@type": "Organization",
        name: "AgroAlerta AI",
        url: "https://agroalerta.vercel.app",
        description:
          "Equipo del Hackathon Build and Pitch 2026 en la Universidad del Valle de Guatemala.",
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(([q, a]) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <main className={`hb ${serif.variable} ${mono.variable}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Header */}
      <header className="hb-header">
        <div className="wrap hb-header-in">
          <Link href="/" className="brand" aria-label="AgroAlerta, inicio">
            <LeafMark />
            <span className="brand-word">AgroAlerta</span>
          </Link>
          <nav className="hb-nav" aria-label="Secciones de la página">
            <a href="#laminas">Láminas</a>
            <a href="#como">Cómo funciona</a>
            <a href="#ficha">Ficha</a>
            <a href="#preguntas">Preguntas</a>
          </nav>
          <Link href="/app" className="btn btn-sm">
            Abrir la app
          </Link>
        </div>
      </header>

      {/* Lámina I — Hero */}
      <section className="hero grid-bg" aria-labelledby="hero-title">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <Reveal>
              <p className="eyebrow">
                <span className="plate-no">Lámina I</span> · Coffea arabica L.
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h1 id="hero-title">
                Mirá la <em>hoja</em>. Cuidá el café.
              </h1>
            </Reveal>
            <Reveal delay={160}>
              <p className="lead">
                Tomá una foto de la hoja de café. AgroAlerta te dice si parece
                roya u otra enfermedad y qué revisar hoy. Funciona en el
                teléfono, también sin señal.
              </p>
            </Reveal>
            <Reveal delay={230}>
              <div className="cta-row">
                <Link href="/app" className="btn">
                  Probar con una hoja
                </Link>
                <a href="#como" className="text-link">
                  Ver cómo funciona <span aria-hidden="true">↓</span>
                </a>
              </div>
            </Reveal>
            <Reveal delay={300}>
              <p className="trust mono">
                <span className="dot" aria-hidden="true" /> Sin señal: funciona
                <span className="trust-sep" aria-hidden="true">
                  ·
                </span>
                Sin cuenta
                <span className="trust-sep" aria-hidden="true">
                  ·
                </span>
                Hecho en Guatemala
              </p>
            </Reveal>
          </div>
          <div className="hero-plate">
            <Reveal as="figure" className="plate hero-card settle">
              <div className="plate-paper">
                <img
                  src="/laminas/kohler-1000.webp"
                  srcSet="/laminas/kohler-600.webp 600w, /laminas/kohler-1000.webp 1000w"
                  sizes="(max-width: 900px) 92vw, 460px"
                  width={1000}
                  height={1379}
                  alt="Lámina botánica de Coffea arabica con rama, hojas, flores y cerezas, de Köhler, 1887"
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                />
              </div>
              <figcaption className="caption">
                Lám. I — Coffea arabica L. · F. E. Köhler, 1887 · Dominio
                público
              </figcaption>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Strip de números */}
      <section className="strip" aria-label="Datos clave">
        <div className="wrap strip-grid">
          <Reveal className="stat">
            <p className="stat-n">7</p>
            <p className="mono stat-l">clases de hoja que orienta</p>
          </Reveal>
          <Reveal className="stat" delay={90}>
            <p className="stat-n">0</p>
            <p className="mono stat-l">
              señal necesaria después de la primera vez
            </p>
          </Reveal>
          <Reveal className="stat" delay={180}>
            <p className="stat-n">1</p>
            <p className="mono stat-l">foto para empezar</p>
          </Reveal>
        </div>
      </section>

      {/* Lámina II — El enemigo */}
      <section className="section" id="laminas" aria-labelledby="enemigo-title">
        <div className="wrap two-col">
          <Reveal as="figure" className="plate">
            <div className="plate-paper">
              <img
                src="/laminas/roya1874-850.webp"
                srcSet="/laminas/roya1874-500.webp 500w, /laminas/roya1874-850.webp 850w"
                sizes="(max-width: 900px) 92vw, 520px"
                width={850}
                height={658}
                alt="Grabado científico de 1874 de Hemileia vastatrix, el hongo de la roya del café"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="caption">
              Lám. II — Hemileia vastatrix · Berkeley &amp; Broome, 1874 ·
              Dominio público
            </figcaption>
          </Reveal>
          <div className="col-copy">
            <Reveal>
              <p className="eyebrow">
                <span className="plate-no">Lámina II</span> · El enemigo
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="enemigo-title">
                La roya no avisa <em>dos</em> veces.
              </h2>
            </Reveal>
            <Reveal delay={150}>
              <p className="big-number">15%</p>
              <p>
                En la cosecha 2012-13, Anacafé reportó cerca de 15% menos café
                oro y roya en alrededor del 70% del parque cafetalero.{" "}
                <a
                  className="src-link"
                  href="https://reliefweb.int/report/guatemala/roya-del-caf%C3%A9-se-propaga-nuevas-%C3%A1reas"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Fuente
                </a>
              </p>
            </Reveal>
            <Reveal delay={220}>
              <p>
                El polvo amarillo-anaranjado aparece en el envés de la hoja.
                Verlo a tiempo es la diferencia.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Lámina III — La foto (demo) */}
      <section className="section demo" id="como" aria-labelledby="demo-title">
        <div className="wrap">
          <Reveal className="center-head">
            <p className="eyebrow">
              <span className="plate-no">Lámina III</span> · La foto
            </p>
            <h2 id="demo-title">
              Una foto. Una <em>respuesta</em>.
            </h2>
          </Reveal>
          <div className="demo-stage">
            <Reveal className="step step-1" delay={120}>
              <p className="mono step-n">01</p>
              <p>Tomá la foto de la hoja</p>
            </Reveal>
            <Reveal className="phone-wrap" delay={80}>
              <div className="phone">
                <div className="phone-screen">
                  <div className="phone-photo">
                    <img
                      src="/photos/roya.webp"
                      width={900}
                      height={675}
                      alt="Ejemplo en la app: envés de una hoja de café con polvo de roya y la zona marcada"
                      loading="lazy"
                      decoding="async"
                    />
                    <i className="corner c-tl" aria-hidden="true" />
                    <i className="corner c-tr" aria-hidden="true" />
                    <i className="corner c-bl" aria-hidden="true" />
                    <i className="corner c-br" aria-hidden="true" />
                    <span className="bbox">
                      <span className="bbox-tag mono">Ejemplo · Roya 92%</span>
                    </span>
                  </div>
                  <div className="phone-result">
                    <p className="phone-result-title">Parece roya</p>
                    <p>
                      Revisá el envés de las hojas de abajo y avisá al técnico.
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal className="step step-2" delay={200}>
              <p className="mono step-n">02</p>
              <p>Mirá la zona marcada</p>
            </Reveal>
            <Reveal className="step step-3" delay={280}>
              <p className="mono step-n">03</p>
              <p>Hacé el paso de hoy</p>
            </Reveal>
          </div>
          <Reveal className="demo-foot">
            <p className="caption">
              Imagen de ejemplo. El porcentaje es ilustrativo.
            </p>
            <Link href="/app" className="btn">
              Abrir la app
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Lámina IV — Lo que orienta */}
      <section className="section" aria-labelledby="clases-title">
        <div className="wrap">
          <div className="clases-intro">
            <div className="col-copy">
              <Reveal>
                <p className="eyebrow">
                  <span className="plate-no">Lámina IV</span> · Lo que orienta
                </p>
              </Reveal>
              <Reveal delay={80}>
                <h2 id="clases-title">
                  Siete clases, una <em>pista</em>.
                </h2>
                <p>
                  Siete clases: roya, cercospora (ojo pardo), minador, phoma,
                  ácaro rojo, mancha de la cereza y hoja sana. Es una
                  orientación, no un laboratorio.
                </p>
                <p>
                  <Link className="text-link" href="/guias/enfermedades-del-cafe">
                    Leé la guía de enfermedades del café
                  </Link>
                </p>
                <p className="note">
                  ¿Broca? La broca vive en el grano; esta herramienta mira
                  hojas.{" "}
                  <Link className="src-link" href="/guias/broca-del-cafe">
                    Guía de broca
                  </Link>
                </p>
              </Reveal>
            </div>
            <Reveal as="figure" className="plate plate-sm" delay={140}>
              <div className="plate-paper">
                <img
                  src="/laminas/roya1911-505.webp"
                  width={505}
                  height={626}
                  alt="Grabado en grises de 1911 de una hoja de café con manchas de roya"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="caption">
                Lám. — hoja con roya · Encyclopaedia Britannica, 1911 · Dominio
                público
              </figcaption>
            </Reveal>
          </div>
          <ul className="clases-row">
            {clases.map((c, i) => (
              <Reveal as="li" className="clase" key={c.plate} delay={i * 90}>
                <figure className="plate">
                  <div className="plate-paper clase-photo">
                    <img
                      src={c.src}
                      width={c.width}
                      height={c.height}
                      alt={c.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <figcaption className="caption">
                    <span className="plate-no">
                      {c.plate} {c.name}
                    </span>
                  </figcaption>
                  <p className="clase-note">{c.note}</p>
                </figure>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Lámina V — En la finca */}
      <section className="finca" aria-labelledby="finca-title">
        <div className="finca-photo">
          <img
            src="/photos/cafetal.webp"
            width={900}
            height={1331}
            alt="Cafetal bajo sombra en Guatemala, con matas de café entre árboles"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="finca-copy">
          <Reveal>
            <p className="eyebrow">
              <span className="plate-no">Lámina V</span> · En la finca
            </p>
            <p className="mono muted-label">Ejemplo inventado</p>
          </Reveal>
          <Reveal delay={80}>
            <h2 id="finca-title">Finca Los Pinos, Chimaltenango.</h2>
          </Reveal>
          <Reveal delay={150}>
            <div className="timeline-card">
              <p className="mono timeline-tag">Datos de ejemplo</p>
              <ol className="timeline">
                <li>
                  <span className="mono t-date">3 nov</span>
                  <span>Roya leve, lote 2</span>
                </li>
                <li>
                  <span className="mono t-date">17 nov</span>
                  <span>Se aplicó lo recomendado por el técnico</span>
                </li>
                <li>
                  <span className="mono t-date">1 dic</span>
                  <span>Hojas nuevas sanas</span>
                </li>
              </ol>
            </div>
          </Reveal>
          <Reveal delay={220}>
            <p>
              El historial queda en tu teléfono. No hay cuenta. Podés sacar un
              respaldo en Ajustes.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Lámina VI — Sin señal */}
      <section className="section senal" aria-labelledby="senal-title">
        <div className="wrap senal-grid">
          <div>
            <Reveal>
              <p className="eyebrow">
                <span className="plate-no">Lámina VI</span> · Sin señal
              </p>
            </Reveal>
            <Reveal delay={80}>
              <h2 id="senal-title" className="senal-line">
                En el cafetal no hay <em>señal</em>. No importa.
              </h2>
            </Reveal>
          </div>
          <div className="senal-points">
            <Reveal className="point" delay={120}>
              <p className="mono step-n">01</p>
              <p>La primera vez se baja el modelo (unos 48 MB).</p>
            </Reveal>
            <Reveal className="point" delay={200}>
              <p className="mono step-n">02</p>
              <p>Después la foto se revisa en el teléfono.</p>
            </Reveal>
            <Reveal className="point" delay={280}>
              <p className="mono step-n">03</p>
              <p>
                Si tu teléfono es justo, la foto espera y se revisa al volver la
                red.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Ficha técnica */}
      <section className="ficha grid-bg" id="ficha" aria-labelledby="ficha-title">
        <div className="wrap">
          <Reveal as="figure" className="ficha-sheet">
            <div className="ficha-main">
              <p className="eyebrow eyebrow-ink">Ficha técnica</p>
              <h2 id="ficha-title" className="ficha-h">
                Lo que hay <em>adentro</em>.
              </h2>
              <dl className="spec-list">
                {ficha.map(([k, v]) => (
                  <div className="spec-row" key={k}>
                    <dt className="mono">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="ficha-plate">
              <div className="ficha-plate-img">
                <img
                  src="/laminas/blanco-1000.webp"
                  srcSet="/laminas/blanco-600.webp 600w, /laminas/blanco-1000.webp 1000w"
                  sizes="(max-width: 900px) 60vw, 300px"
                  width={1000}
                  height={1399}
                  alt="Lámina botánica de Coffea arabica de Francisco Manuel Blanco, Flora de Filipinas"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <figcaption className="caption caption-ink">
                Lám. VII — Coffea arabica · F. M. Blanco, 1880–83 · Dominio
                público
              </figcaption>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Lámina VII — El equipo */}
      <section className="section equipo" aria-labelledby="equipo-title">
        <div className="wrap equipo-in">
          <Reveal>
            <p className="eyebrow">
              <span className="plate-no">Lámina VII</span> · El equipo
            </p>
          </Reveal>
          <Reveal delay={80}>
            <h2 id="equipo-title">
              De un hackathon en la <em>UVG</em>.
            </h2>
            <p>
              Hackathon Build and Pitch 2026, Universidad del Valle de
              Guatemala. Equipo: Emerson Sontay y HoE18adk. Se construyó con
              ayuda de herramientas de IA.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Preguntas */}
      <section className="section preguntas" id="preguntas" aria-labelledby="faq-title">
        <div className="wrap faq-wrap">
          <Reveal>
            <p className="eyebrow">Preguntas</p>
            <h2 id="faq-title">
              Antes de <em>probar</em>.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="faq-list">
              {faq.map(([q, a]) => (
                <details key={q} className="faq-item">
                  <summary>
                    <span>{q}</span>
                    <span className="mono faq-ind" aria-hidden="true" />
                  </summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA final */}
      <section className="final" aria-labelledby="final-title">
        <div className="wrap final-grid">
          <div className="final-copy">
            <Reveal>
              <h2 id="final-title">Llevá AgroAlerta a la parcela.</h2>
            </Reveal>
            <Reveal delay={100}>
              <Link href="/app" className="btn">
                Abrir la app
              </Link>
            </Reveal>
          </div>
          <Reveal as="figure" className="plate final-plate" delay={140}>
            <div className="plate-paper final-detail">
              <img
                src="/laminas/kohler-1000.webp"
                srcSet="/laminas/kohler-600.webp 600w, /laminas/kohler-1000.webp 1000w"
                sizes="(max-width: 900px) 92vw, 420px"
                width={1000}
                height={1379}
                alt="Detalle de la rama con hojas y cerezas de la lámina de Coffea arabica de Köhler"
                loading="lazy"
                decoding="async"
              />
            </div>
            <figcaption className="caption">
              Detalle · Lám. I — Coffea arabica L. · F. E. Köhler, 1887 ·
              Dominio público
            </figcaption>
          </Reveal>
        </div>
      </section>

      {/* Footer */}
      <footer className="hb-footer">
        <div className="wrap">
          <div className="footer-brand">
            <LeafMark />
            <span className="brand-word">AgroAlerta</span>
          </div>
          <p className="mono footer-line">AgroAlerta AI · Guatemala</p>
          <p className="credits">
            Láminas: Köhler 1887, Berkeley &amp; Broome 1874, Encyclopaedia
            Britannica 1911, Blanco 1880–83 — dominio público, vía Wikimedia
            Commons. Fotos: Wikimedia Commons — Scot Nelson (roya); Canopy,
            traditional shade coffee, Guatemala (cafetal); Hand holding coffee
            cherries (mano con cerezas). Modelo: CC-BY-4.0, Multi-crop disease
            models, IXR. Créditos completos en el repositorio.
          </p>
          <nav aria-label="Guías de cultivo">
            <p className="mono footer-line">Guías</p>
            <ul className="guias-list">
              {GUIAS.map((guia) => (
                <li key={guia.slug}>
                  <Link href={`/guias/${guia.slug}`}>{guia.title}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </footer>
    </main>
  );
}
