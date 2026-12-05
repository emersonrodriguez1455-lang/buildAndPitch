import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { GUIAS } from "../lib/guias";
import LeafCurtain from "../components/landing/LeafCurtain";
import Reveal from "../components/landing/Reveal";
import { CountUp, DemoTabs, PillNav } from "../components/landing/r3";
import "./landing.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--f-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgroAlerta te ayuda a detectar la roya antes de que te cueste la cosecha",
  description:
    "Escaneá una hoja de café con tu teléfono, también sin señal, y recibí pasos claros para cuidar tu parcela. AgroAlerta, hecho en Guatemala.",
  keywords: [
    "roya del café",
    "broca",
    "enfermedades del café Guatemala",
    "AgroAlerta",
    "café",
    "detección de roya",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    title: "AgroAlerta te ayuda a detectar la roya antes de que te cueste la cosecha",
    description:
      "Una hoja, de cerca, con luz. Detectá señales de roya en tu cafetal desde el teléfono, también sin internet.",
    url: "/",
    locale: "es_GT",
    type: "website",
    images: [
      {
        url: "/photos/r3/ladera-dia-1920.webp",
        width: 1920,
        height: 1440,
        alt: "Cafetal en ladera al sol, con hileras de café y montañas, en Costa Rica",
      },
    ],
  },
};

const FAQS: { q: string; a: string }[] = [
  {
    q: "¿Funciona sin internet?",
    a: "Sí. La primera vez el teléfono baja el modelo y la página. Después podés escanear hojas y ver tus resultados sin señal. Solo necesitás conexión para actualizar el modelo o para abrir los enlaces de fuentes y guías.",
  },
  {
    q: "¿Esto reemplaza un análisis de laboratorio?",
    a: "No. AgroAlerta es una ayuda para mirar a tiempo, no un diagnóstico de laboratorio. La foto, la luz y el ángulo cambian el resultado. Si el problema avanza o tenés dudas, hablá con tu técnico o con Anacafé. No reemplaza al técnico.",
  },
  {
    q: "¿Dónde quedan mis fotos?",
    a: "En tu teléfono. Las fotos y los registros se guardan en el almacenamiento local del navegador, no se suben a un servidor nuestro. Si borrás los datos del navegador o cambiás de teléfono, se pierden: por eso existe la opción de sacar un respaldo.",
  },
  {
    q: "¿Detecta broca en el grano?",
    a: "No. El modelo mira hojas, no granos. La broca se revisa en el fruto, con trampas y cortando granos; una foto de una hoja no alcanza para confirmarla. Para broca, seguí el manejo integrado que recomienda Anacafé.",
  },
  {
    q: "¿Qué modelo usa y con qué licencia?",
    a: "Usa un modelo ConvNeXt de clasificación de imágenes, ejecutado en el navegador. El modelo es de IXR y se distribuye con licencia CC-BY-4.0; el crédito correspondiente va en el pie de esta página y en Ajustes.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: "No publicamos precios en esta página. Podés abrir la app y probarla con una hoja o con el ejemplo incluido, sin crear una cuenta.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      name: "AgroAlerta",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web, Android, iOS (navegador)",
      url: "https://agroalerta.example/",
      inLanguage: "es-GT",
      description:
        "App web para revisar hojas de café con el teléfono, también sin internet, y recibir pasos de manejo para roya y otras señales.",
      offers: { "@type": "Offer", price: "0", priceCurrency: "GTQ" },
      author: { "@id": "#org" },
    },
    {
      "@type": "Organization",
      "@id": "#org",
      name: "AgroAlerta AI",
      areaServed: "Guatemala",
      description:
        "Equipo del Hackathon Build and Pitch 2026 de la Universidad del Valle de Guatemala: Emerson Sontay y HoE18adk.",
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
  ],
};

const CLASES: {
  name: string;
  line: string;
  tone: "act" | "watch" | "ok" | "note";
  src?: string;
  alt?: string;
  w?: number;
  h?: number;
}[] = [
  {
    name: "Roya",
    line: "Polvo anaranjado en el envés.",
    tone: "act",
    src: "/photos/r2/hoja-roya-800.webp",
    alt: "Hoja de café con manchas de roya",
    w: 800,
    h: 600,
  },
  {
    name: "Ojo pardo",
    line: "Mancha redonda, a veces con centro claro.",
    tone: "act",
    src: "/photos/r3/ojo-pardo-800.webp",
    alt: "Hoja de café con una mancha redonda de ojo pardo",
    w: 800,
    h: 800,
  },
  {
    name: "Phoma",
    line: "Se mira en los brotes nuevos.",
    tone: "act",
    src: "/photos/r3/phoma-800.webp",
    alt: "Planta de café con daño de phoma en una hoja",
    w: 800,
    h: 800,
  },
  {
    name: "Manchas",
    line: "En hojas y en cerezas cercanas.",
    tone: "act",
    src: "/photos/r3/manchas-800.webp",
    alt: "Cerezas de café con manchas de baya",
    w: 800,
    h: 800,
  },
  {
    name: "Minador",
    line: "Caminitos claros dentro de la hoja.",
    tone: "watch",
    src: "/photos/r3/minador-800.webp",
    alt: "Mina de Leucoptera coffeella en una hoja",
    w: 800,
    h: 800,
  },
  {
    name: "Ácaro rojo",
    line: "Oligonychus ilicis. La foto es sobre acebo, no sobre café.",
    tone: "watch",
    src: "/photos/r3/acaro-800.webp",
    alt: "Ácaro rojo sobre una hoja de acebo, no de café",
    w: 800,
    h: 600,
  },
  {
    name: "Sana",
    line: "Sin esas señales. Seguí el recorrido.",
    tone: "ok",
    src: "/photos/r3/sana-800.webp",
    alt: "Hojas verdes de cafeto, sin manchas visibles",
    w: 800,
    h: 800,
  },
];

function LeafIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z" fill="currentColor" opacity=".22" />
      <path d="M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4.5 20C8 14.5 12 10.5 18 6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function CareIcon({ kind }: { kind: "agua" | "poda" | "frasco" }) {
  const common = {
    width: 32,
    height: 32,
    viewBox: "0 0 32 32",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (kind === "poda") {
    return (
      <svg {...common}>
        <circle cx="9" cy="23" r="3.5" />
        <circle cx="23" cy="23" r="3.5" />
        <path d="M12 20 24 6M20 20 8 6" />
      </svg>
    );
  }
  if (kind === "frasco") {
    return (
      <svg {...common}>
        <path d="M12 6h8M13 6v4l-4 8a6 6 0 0 0 14 0l-4-8V6" />
        <path d="M11 18h10" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M6 14h12l-1.4 11H7.4L6 14Z" />
      <path d="M18 15l7-5M8 14V10a4 4 0 0 1 8 0" />
      <path d="M6 17H4a2.5 2.5 0 0 0 0 5h2.4" />
    </svg>
  );
}

export default function LandingPage() {
  return (
    <main className={`r2 ${fraunces.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <LeafCurtain />
      <PillNav />

      <section className="r2-hero" aria-label="AgroAlerta">
        <div id="r2-sentinel" className="r2-sentinel" />
        <picture>
          <source
            type="image/webp"
            srcSet="/photos/r3/ladera-dia-640.webp 640w, /photos/r3/ladera-dia-960.webp 960w, /photos/r3/ladera-dia-1920.webp 1920w"
            sizes="100vw"
          />
          <img
            className="r2-hero-photo"
            src="/photos/r3/ladera-dia-1920.webp"
            alt="Cafetal en ladera al sol, con hileras de café y montañas, en Costa Rica"
            width={1920}
            height={1440}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        <div className="r2-hero-veil" aria-hidden="true" />

        <div className="r2-hero-body">
          <p className="r2-eyebrow">En el teléfono, también sin señal</p>
          <h1>AgroAlerta te ayuda a detectar la roya antes de que te cueste la cosecha.</h1>
          <div className="r2-hero-actions">
            <Link href="/app" className="btn-fill" data-curtain>
              Probar con una hoja
            </Link>
            <a href="#cerro" className="r2-btn-ghost">
              Ver cómo funciona
            </a>
          </div>
        </div>

        <div className="r2-risk glass" role="status">
          <span className="r2-risk-leaf">
            <LeafIcon size={20} />
          </span>
          <span className="r2-risk-text">
            Riesgo de roya hoy: bajo
            <small>Ejemplo</small>
          </span>
        </div>
      </section>

      <Reveal as="section" id="cerro" className="r2-cerro" ariaLabel="Del cerro a la hoja">
        <div className="r2-cerro-head">
          <h2>Del cerro a la hoja.</h2>
          <p className="r2-lead">Bajá un poco. Del cafetal entero llegamos a la mancha que hay que mirar hoy.</p>
        </div>
        <div className="r2-cerro-stage">
          <div className="r2-cerro-layer r2-cerro-farm">
            <img
              src="/photos/r2/cafetal-ladera-1136.webp"
              alt="Ladera con hileras de café en el valle de Orosí"
              width={1136}
              height={852}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="r2-cerro-layer r2-cerro-leaf">
            <img
              src="/photos/r2/hoja-roya-1400.webp"
              alt="Hoja de café con manchas de roya, sostenida con la mano"
              width={1400}
              height={1050}
              loading="lazy"
              decoding="async"
            />
            <span className="r2-box r2-box-a">
              <span className="r2-box-tag">Roya · ejemplo</span>
            </span>
            <span className="r2-box r2-box-b">
              <span className="r2-box-tag">Envés</span>
            </span>
            <p className="r2-cerro-note">Imagen de ejemplo. Las cajas son ilustrativas.</p>
          </div>
        </div>
      </Reveal>

      <section id="importa" className="r2-importa">
        <div className="r2-importa-stage">
          <img
            className="r2-importa-photo"
            src="/photos/r2/cosecha-1920.webp"
            alt="Caficultor cortando cerezas de café en la ladera"
            width={1920}
            height={1280}
            loading="lazy"
            decoding="async"
          />
          <div className="r2-importa-veil" aria-hidden="true" />
        </div>
        <div className="r2-importa-band">
          <img
            className="r2-importa-band-photo"
            src="/photos/r2/cosecha-960.webp"
            alt=""
            width={960}
            height={640}
            loading="lazy"
            decoding="async"
          />
          <h2>Por eso hay que cuidarlo a tiempo.</h2>
          <div className="r2-stats">
            <article className="r2-stat glass">
              <p className="r2-stat-num">
                <CountUp value={15} suffix="%" />
              </p>
              <p className="r2-stat-txt">menos café oro en la cosecha 2012-13, frente a la anterior.</p>
              <a
                className="r2-src"
                href="https://www.anacafe.org/uploads/file/d875d9979c4a4f438c8c2a2b9835911a/El-Cafetal-12.pdf"
                target="_blank"
                rel="noopener noreferrer"
              >
                Anacafé, El Cafetal n.º 37, 2013
              </a>
            </article>
            <article className="r2-stat glass">
              <p className="r2-stat-num">
                <CountUp value={70} suffix="%" />
              </p>
              <p className="r2-stat-txt">del parque cafetalero tenía roya en ese ciclo.</p>
              <a
                className="r2-src"
                href="https://hemeroteca.lahora.gt/cierra-con-exito-ano-cafetero-pese-a-impacto-de-roya-y-precios/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Anacafé, citada en La Hora, 19 oct 2013
              </a>
            </article>
            <article className="r2-stat glass">
              <p className="r2-stat-num">
                <CountUp value={500000} prefix="+" />
              </p>
              <p className="r2-stat-txt">empleos al año, y 125 000 familias productoras.</p>
              <a
                className="r2-src"
                href="https://www.anacafe.org/cierre-cosecha-2023-2024/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Anacafé, cierre de cosecha 2023-24
              </a>
            </article>
          </div>
        </div>
      </section>

      <section id="como" className="r2-band r2-como">
        <div className="r2-wrap">
          <h2>Cómo funciona.</h2>
          <p className="r2-lead">Tres pasos, en el teléfono. Sin cuenta.</p>
          <ol className="r2-steps">
            <li>
              <figure>
                <img
                  src="/photos/r2/hoja-roya-800.webp"
                  alt="Hoja de café con manchas, la foto que se toma de cerca"
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>01</figcaption>
              </figure>
              <div>
                <h3>Sacá la foto</h3>
                <p>Una hoja, de cerca, con luz. Sirve la cámara del teléfono o una imagen de la galería.</p>
              </div>
            </li>
            <li>
              <figure className="r2-step-marked">
                <img
                  src="/photos/r2/hoja-roya-800.webp"
                  alt="La misma hoja, con cajas de ejemplo sobre las manchas"
                  width={800}
                  height={600}
                  loading="lazy"
                  decoding="async"
                />
                <span className="r2-box r2-box-a">
                  <span className="r2-box-tag">Mancha · ejemplo</span>
                </span>
                <figcaption>02</figcaption>
              </figure>
              <div>
                <h3>Mirá las manchas</h3>
                <p>El modelo marca lo que reconoce en la hoja. Las cajas ilustran; no son un laboratorio.</p>
              </div>
            </li>
            <li>
              <figure className="r2-step-care">
                <img
                  src="/photos/r2/cosecha-960.webp"
                  alt="Caficultor entre las matas, en la cosecha"
                  width={960}
                  height={640}
                  loading="lazy"
                  decoding="async"
                />
                <ul>
                  <li>
                    <CareIcon kind="agua" />
                    <span>Regá con criterio, no a ciegas.</span>
                  </li>
                  <li>
                    <CareIcon kind="poda" />
                    <span>Marcá la mata y volvé a mirar.</span>
                  </li>
                  <li>
                    <CareIcon kind="frasco" />
                    <span>Antes de echar algo, consultá.</span>
                  </li>
                </ul>
                <figcaption>03</figcaption>
              </figure>
              <div>
                <h3>Actuá hoy</h3>
                <p>Hasta tres pasos claros. Si la señal falta, igual quedan guardados en el teléfono.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section id="enfermedades" className="r2-band r2-clases">
        <div className="r2-wrap">
          <h2>Lo que puede marcar.</h2>
          <p className="r2-lead">
            Siete clases del modelo. Una foto orienta para decidir a quién visitar hoy. No reemplaza al técnico.
          </p>
          <div className="r2-gallery">
            {CLASES.map((item) => (
              <article key={item.name} className={`r2-clase r2-clase-${item.tone}`}>
                {item.src ? (
                  <img src={item.src} alt={item.alt ?? ""} width={item.w} height={item.h} loading="lazy" decoding="async" />
                ) : null}
                <div className="r2-clase-copy">
                  <h3>{item.name}</h3>
                  <p>{item.line}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="app-demo" className="r2-band r2-app">
        <div className="r2-wrap r2-app-grid">
          <div className="r2-app-copy">
            <h2>Escaneá. Mirá. Actuá.</h2>
            <p className="r2-lead">El mismo recorrido, en el teléfono. Cambiá de pantalla.</p>
            <Link href="/app" className="btn-fill" data-curtain>
              Abrir la app
            </Link>
          </div>
          <DemoTabs />
        </div>
      </section>

      <Reveal as="section" id="estadisticas" className="r2-dash" ariaLabel="Estadísticas de ejemplo">
        <img
          className="r2-dash-photo"
          src="/photos/r2/cafetal-ladera-1136.webp"
          alt=""
          width={1136}
          height={852}
          loading="lazy"
          decoding="async"
        />
        <div className="r2-dash-veil" aria-hidden="true" />
        <div className="r2-dash-in">
          <p className="r2-eyebrow">Ejemplo</p>
          <h2>El mes, de un vistazo.</h2>
          <p className="r2-dash-lead">
            Así se ve Mis cosechas con datos inventados. No son de una finca real.
          </p>
          <div className="r2-dash-grid">
            <article className="r2-stat glass">
              <p className="r2-stat-num">
                <CountUp value={12} />
              </p>
              <p className="r2-stat-txt">hojas revisadas este mes. Ejemplo.</p>
            </article>
            <article className="r2-stat glass">
              <p className="r2-stat-num">
                <CountUp value={4} />
              </p>
              <p className="r2-stat-txt">con señal de roya. Ejemplo.</p>
            </article>
            <article className="r2-stat glass">
              <p className="r2-stat-num">
                <CountUp value={7} />
              </p>
              <p className="r2-stat-txt">hojas que se ven sanas. Ejemplo.</p>
            </article>
            <article className="r2-stat glass r2-dash-chart">
              <p className="r2-dash-chart-title">Este mes · ejemplo</p>
              <div className="r2-bar-row">
                <span className="r2-bar-label">Roya</span>
                <span className="r2-bar-track">
                  <i className="r2-bar-grow" style={{ width: "33%" }} />
                </span>
              </div>
              <div className="r2-bar-row">
                <span className="r2-bar-label">Sanas</span>
                <span className="r2-bar-track">
                  <i className="r2-bar-grow" style={{ width: "58%" }} />
                </span>
              </div>
              <div className="r2-bar-row">
                <span className="r2-bar-label">Otras</span>
                <span className="r2-bar-track">
                  <i className="r2-bar-grow" style={{ width: "8%" }} />
                </span>
              </div>
            </article>
          </div>
        </div>
      </Reveal>

      <section id="senal" className="r2-band r2-senal">
        <div className="r2-senal-grid">
          <figure>
            <img
              src="/photos/r3/ladera-dia-960.webp"
              alt="Hileras de café en la ladera, de día, en Costa Rica"
              width={960}
              height={720}
              loading="lazy"
              decoding="async"
            />
          </figure>
          <div className="r2-senal-copy">
            <h2>Funciona sin señal.</h2>
            <p className="r2-lead">
              La primera vez el teléfono baja el modelo. Después, la hoja se mira ahí mismo.
            </p>
            <ol>
              <li>
                <span>01</span>
                <p>Las fotos se quedan en tu teléfono. No las subimos a un servidor nuestro.</p>
              </li>
              <li>
                <span>02</span>
                <p>Podés escanear cuando no hay red. El resultado espera en el aparato.</p>
              </li>
              <li>
                <span>03</span>
                <p>Con señal, el servidor da una segunda opinión. Sin señal, igual ves los pasos de hoy.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      <section id="preguntas" className="r2-band r2-faq-band">
        <div className="r2-faq-in">
          <h2>Preguntas</h2>
          <div className="r2-faq">
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section id="cierre" className="r2-cierre">
        <img
          className="r2-cierre-photo"
          src="/photos/r2/solola-ocaso-1920.webp"
          alt="Los volcanes de Sololá al caer la luz"
          width={1920}
          height={1280}
          loading="lazy"
          decoding="async"
        />
        <div className="r2-cierre-veil" aria-hidden="true" />
        <div className="r2-cierre-in">
          <h2>Llevá AgroAlerta a la parcela.</h2>
          <Link href="/app" className="btn-fill" data-curtain>
            Abrir la app
          </Link>
        </div>
      </section>

      <section className="r2-end">
        <div className="r2-end-in">
          <h2 className="r2-end-title">De un hackathon en la UVG.</h2>
          <p>
            Hackathon Build and Pitch 2026, Universidad del Valle de Guatemala. Equipo: Emerson Sontay y
            HoE18adk. Se construyó con ayuda de herramientas de IA.
          </p>
          <footer className="r2-footer">
            <p>
              Fotos: cafetal al sol en Costa Rica, Pigment-Ink, CC BY-SA 4.0. Volcanes de Sololá, Diego
              Girón, Pexels. Ladera de Orosí, Dirk van der Made, CC BY-SA 3.0. Cosecha, 1500m Coffee, Pexels.
              Roya, Smartse, CC BY-SA 3.0. Ojo pardo, Ernani Zimmermann, CC BY-SA 4.0. Phoma, Victor M. Vicente
              Selvas, CC BY-SA 4.0. Manchas, Scot Nelson, CC0. Minador, B. Phalan, CC BY 4.0. Ácaro, Tracy
              Wootten, CC BY 3.0 US (sobre acebo, no café). Hojas sanas, Truehmer, CC BY-SA 4.0.
            </p>
            <p>Modelo ConvNeXt de IXR, licencia CC-BY-4.0. Las cifras de Anacafé se citan con su fuente.</p>
            <nav className="r2-guias" aria-label="Guías de cultivo">
              {GUIAS.map((g) => (
                <Link key={g.slug} href={`/guias/${g.slug}`}>
                  {g.title}
                </Link>
              ))}
            </nav>
            <p>AgroAlerta AI · Guatemala · sin precios en esta página.</p>
          </footer>
        </div>
      </section>
    </main>
  );
}
