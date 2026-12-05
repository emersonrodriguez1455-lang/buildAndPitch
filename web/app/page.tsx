import type { Metadata } from "next";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { Logo } from "../components/brand/Logo";
import { GUIAS } from "../lib/guias";
import LeafCurtain from "../components/landing/LeafCurtain";
import HowItWorks from "../components/landing/HowItWorks";
import Reveal from "../components/landing/Reveal";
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

const CONDITIONS: {
  name: string;
  look: string;
  note: string;
  src: string;
  w: number;
  h: number;
  alt: string;
  lead?: boolean;
}[] = [
  {
    name: "Roya",
    look: "Polvo anaranjado en el envés.",
    note: "Ejemplo",
    src: "/photos/r2/hoja-roya-800.webp",
    w: 800,
    h: 600,
    alt: "Hoja de café con roya, ejemplo de la clase",
    lead: true,
  },
  {
    name: "Ojo pardo",
    look: "Mancha redonda, centro claro, borde oscuro.",
    note: "Ejemplo",
    src: "/photos/r3/ojo-pardo-800.webp",
    w: 900,
    h: 1200,
    alt: "Hoja de café con mancha de ojo pardo, ejemplo",
  },
  {
    name: "Phoma",
    look: "Se mira en los brotes nuevos.",
    note: "Ejemplo",
    src: "/photos/r3/phoma-800.webp",
    w: 900,
    h: 798,
    alt: "Planta de café con daño en una hoja, ejemplo de phoma",
  },
  {
    name: "Manchas de baya",
    look: "Manchas en la hoja y en la cereza.",
    note: "Ejemplo",
    src: "/photos/r3/manchas-800.webp",
    w: 900,
    h: 1200,
    alt: "Ramas de café con cerezas manchadas, ejemplo",
  },
  {
    name: "Minador",
    look: "Un claro dentro de la hoja, como un caminito.",
    note: "Ejemplo",
    src: "/photos/r3/minador-800.webp",
    w: 900,
    h: 900,
    alt: "Mina de minador en una hoja, ejemplo de Leucoptera coffeella",
  },
  {
    name: "Ácaro rojo",
    look: "La hoja se pone bronceada. El bicho es chiquito.",
    note: "Ejemplo. Esta foto es del ácaro sobre acebo, no sobre café.",
    src: "/photos/r3/acaro-800.webp",
    w: 1000,
    h: 764,
    alt: "Ácaro rojo Oligonychus ilicis visto de cerca, ejemplo sobre acebo",
  },
  {
    name: "Hoja sana",
    look: "Sin mancha rara. Igual mirá otras tres.",
    note: "Ejemplo",
    src: "/photos/r3/sana-800.webp",
    w: 675,
    h: 900,
    alt: "Hojas verdes de cafeto sin manchas, ejemplo de hoja sana",
  },
];

function LeafIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path
        d="M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z"
        fill="currentColor"
        opacity=".22"
      />
      <path
        d="M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M4.5 20C8 14.5 12 10.5 18 6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

function PhoneBean() {
  return (
    <svg className="r2-phone-bean" viewBox="0 0 96 96" width="120" height="120" aria-hidden="true" focusable="false">
      <g transform="rotate(-20 48 48)">
        <ellipse cx="48" cy="48" rx="27" ry="38" fill="#FFFFFF" stroke="#6B3F24" strokeWidth="2.6" />
        <ellipse cx="40" cy="36" rx="8" ry="12" fill="#F7F3EC" />
        <path
          d="M48 14c-9 11 9 16 0 28s9 18 0 34"
          fill="none"
          stroke="#6B3F24"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default function LandingPage() {
  return (
    <main className={`r2 ${fraunces.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <LeafCurtain />

      <header className="r2-header">
        <div className="r2-pill glass">
          <Link href="/" className="r2-brand" aria-label="AgroAlerta, inicio">
            <Logo size={32} />
            <span className="r2-brand-word">AgroAlerta</span>
          </Link>
          <nav className="r2-nav" aria-label="Secciones de la página">
            <a href="#como">Cómo funciona</a>
            <a href="#enfermedades">Enfermedades</a>
            <a href="#importa">Por qué</a>
            <a href="#preguntas">Preguntas</a>
          </nav>
          <Link href="/app" className="btn-fill r2-header-cta" data-curtain>
            Abrir la app
          </Link>
        </div>
      </header>

      <section className="r2-hero" aria-label="AgroAlerta">
        <img
          className="r2-hero-photo"
          src="/photos/r3/ladera-dia-1920.webp"
          srcSet="/photos/r3/ladera-dia-640.webp 640w, /photos/r3/ladera-dia-960.webp 960w, /photos/r3/ladera-dia-1920.webp 1920w"
          sizes="100vw"
          width={1920}
          height={1440}
          alt="Cafetal en ladera al sol, con hileras de café y montañas, en Costa Rica"
          fetchPriority="high"
          decoding="async"
        />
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
          <p className="r2-lead">
            Bajá un poco. Del cafetal entero llegamos a la mancha que hay que mirar hoy.
          </p>
        </div>
        <div className="r2-cerro-stage">
          <div className="r2-cerro-layer r2-cerro-farm">
            <img
              src="/photos/r2/cafetal-ladera-1136.webp"
              srcSet="/photos/r2/cafetal-ladera-800.webp 800w, /photos/r2/cafetal-ladera-1136.webp 1136w"
              sizes="100vw"
              width={1136}
              height={852}
              alt="Ladera con hileras de café en el valle de Orosí"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="r2-cerro-layer r2-cerro-leaf">
            <img
              src="/photos/r2/hoja-roya-1400.webp"
              srcSet="/photos/r2/hoja-roya-800.webp 800w, /photos/r2/hoja-roya-1400.webp 1400w"
              sizes="100vw"
              width={1400}
              height={1050}
              alt="Hoja de café con manchas de roya, sostenida con la mano"
              loading="lazy"
              decoding="async"
            />
            <span className="r2-scan" aria-hidden="true" />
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
            srcSet="/photos/r2/cosecha-640.webp 640w, /photos/r2/cosecha-960.webp 960w, /photos/r2/cosecha-1920.webp 1920w"
            sizes="100vw"
            width={1920}
            height={1280}
            alt="Caficultor cortando cerezas de café en la ladera"
            loading="lazy"
            decoding="async"
          />
          <div className="r2-importa-veil" aria-hidden="true" />
        </div>
        <div className="r2-importa-in">
          <h2>Por eso hay que cuidarlo a tiempo.</h2>
          <div className="r2-stats">
            <article className="r2-stat glass">
              <p className="r2-stat-num">15%</p>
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
              <p className="r2-stat-num">70%</p>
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
              <p className="r2-stat-num">+500 000</p>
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

      <HowItWorks />

      <Reveal as="section" id="enfermedades" className="r2-enfermedades" ariaLabel="Lo que la hoja puede mostrar">
        <div className="r2-wrap">
          <h2>Lo que la hoja puede mostrar.</h2>
          <p className="r2-lead">
            El modelo separa siete clases. No es un laboratorio. Las fotos son ejemplos de archivo, no de tu finca.
          </p>
          <div className="r2-gallery">
            {CONDITIONS.map((item) => (
              <figure key={item.name} className={item.lead ? "is-lead" : undefined}>
                <img
                  className="r2-shot"
                  src={item.src}
                  alt={item.alt}
                  width={item.w}
                  height={item.h}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption>
                  <strong>{item.name}</strong>
                  <span>{item.look}</span>
                  <small>{item.note}</small>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="r2-aside">
            No entra la broca ni el ojo de gallo.{" "}
            <Link href="/guias/enfermedades-del-cafe">Leé qué sí entra en la foto y qué no.</Link>
          </p>
        </div>
      </Reveal>

      <section id="app-demo" className="r2-app">
        <div className="r2-wrap">
          <h2>Así se ve en la mano.</h2>
          <p className="r2-lead">Escaneá. Mirá. Actuá. Tres pantallas, sin cuenta.</p>
          <div className="r2-phones">
            <figure className="r2-step">
              <div className="r2-phone">
                <div className="r2-screen r2-screen-scan">
                  <div className="r2-screen-top">
                    <p className="r2-screen-kicker">AgroAlerta</p>
                    <p className="r2-screen-heading">Escanear</p>
                    <p className="r2-screen-sub">Una hoja, de cerca, con luz.</p>
                  </div>
                  <PhoneBean />
                  <div className="r2-screen-top">
                    <p className="r2-screen-title">Escanear</p>
                    <p className="r2-screen-link">Subir de la galería</p>
                  </div>
                </div>
              </div>
              <figcaption>Escanear</figcaption>
            </figure>
            <figure className="r2-step">
              <div className="r2-phone">
                <div className="r2-screen r2-screen-result">
                  <div className="r2-screen-photo">
                    <img
                      src="/photos/r2/hoja-roya-800.webp"
                      alt="Hoja de café con manchas de roya, ejemplo de resultado"
                      width={800}
                      height={600}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="r2-box r2-box-phone">
                      <span className="r2-box-tag">Roya · ejemplo</span>
                    </span>
                  </div>
                  <div className="r2-screen-pad">
                    <span className="r2-lights" aria-label="Semáforo: atención">
                      <i className="r2-light r2-light-ok" />
                      <i className="r2-light r2-light-warn is-on" />
                      <i className="r2-light r2-light-danger" />
                    </span>
                    <p className="r2-screen-title">Parece roya · Revisá el envés.</p>
                  </div>
                </div>
              </div>
              <figcaption>Resultado · Ejemplo ilustrativo.</figcaption>
            </figure>
            <figure className="r2-step">
              <div className="r2-phone">
                <div className="r2-screen r2-screen-crops">
                  <div className="r2-screen-pad">
                    <p className="r2-screen-heading">Este mes</p>
                    <div className="r2-bar-row">
                      <span className="r2-bar-label">Roya</span>
                      <span className="r2-bar-track">
                        <i style={{ width: "40%" }} />
                      </span>
                    </div>
                    <div className="r2-bar-row">
                      <span className="r2-bar-label">Sanas</span>
                      <span className="r2-bar-track">
                        <i style={{ width: "70%" }} />
                      </span>
                    </div>
                    <div className="r2-bar-row">
                      <span className="r2-bar-label">Otras</span>
                      <span className="r2-bar-track">
                        <i style={{ width: "25%" }} />
                      </span>
                    </div>
                    <p className="r2-screen-sub">Datos de ejemplo.</p>
                  </div>
                </div>
              </div>
              <figcaption>Mis cosechas · Datos de ejemplo.</figcaption>
            </figure>
          </div>
          <Link href="/app" className="btn-fill" data-curtain>
            Abrir la app
          </Link>
        </div>
      </section>

      <section id="senal" className="r2-senal">
        <div className="r2-wrap r2-senal-grid">
          <div>
            <h2>Funciona sin señal.</h2>
            <p className="r2-lead">
              La primera vez, con internet, el teléfono baja el modelo. Después, en la parcela, la hoja se revisa aunque no haya red.
            </p>
            <ol className="r2-points">
              <li>
                <span>01</span>
                El modelo vive en el teléfono.
              </li>
              <li>
                <span>02</span>
                La foto no se sube a un servidor nuestro.
              </li>
              <li>
                <span>03</span>
                Con señal, podés pedir una segunda opinión.
              </li>
            </ol>
          </div>
          <figure className="r2-senal-photo">
            <img
              src="/photos/r2/hoja-roya-800.webp"
              alt="Hoja guardada en el teléfono, ejemplo de una revisión sin señal"
              width={800}
              height={600}
              loading="lazy"
              decoding="async"
            />
            <figcaption>Guardada en el teléfono · ejemplo</figcaption>
          </figure>
        </div>
      </section>

      <section id="preguntas" className="r2-preguntas">
        <div className="r2-wrap r2-preguntas-in">
          <h2>Preguntas.</h2>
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
          srcSet="/photos/r2/solola-ocaso-960.webp 960w, /photos/r2/solola-ocaso-1920.webp 1920w"
          sizes="100vw"
          width={1920}
          height={1280}
          alt="Los volcanes de Sololá al caer la luz"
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

      <footer className="r2-end">
        <div className="r2-end-in">
          <h2 className="r2-end-title">De un hackathon en la UVG.</h2>
          <p>
            Hackathon Build and Pitch 2026, Universidad del Valle de Guatemala. Equipo: Emerson Sontay y HoE18adk. Se construyó con ayuda de herramientas de IA.
          </p>
          <div className="r2-footer">
            <p>
              Fotos: cafetal al sol en el Camino de Costa Rica (Pigment-Ink, CC BY-SA 4.0); ladera de Orosí (Dirk van der Made, CC BY-SA 3.0); cosecha (1500m Coffee, Pexels); roya (Smartse, CC BY-SA 3.0); ojo pardo (Ernani Zimmermann, CC BY-SA 4.0); phoma (Victor M. Vicente Selvas, CC BY-SA 4.0); manchas de baya (Scot Nelson, CC0); minador (B. Phalan, CC BY 4.0); ácaro (Tracy Wootten, CC BY 3.0 US, sobre acebo); hoja sana (Willow Coville, CC BY-SA 4.0); ocaso de Sololá (Diego Girón, Pexels).
            </p>
            <p>Modelo ConvNeXt de IXR, licencia CC-BY-4.0. Las cifras citadas arriba pertenecen a sus fuentes.</p>
            <nav className="r2-guias" aria-label="Guías de cultivo">
              {GUIAS.map((g) => (
                <Link key={g.slug} href={`/guias/${g.slug}`}>
                  {g.title}
                </Link>
              ))}
            </nav>
            <p>AgroAlerta AI · Guatemala · sin precios en esta página.</p>
          </div>
        </div>
      </footer>
    </main>
  );
}
