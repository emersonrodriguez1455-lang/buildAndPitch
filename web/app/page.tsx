import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Fraunces } from "next/font/google";
import { Logo } from "../components/brand/Logo";
import { GUIAS } from "../lib/guias";
import LeafCurtain from "../components/landing/LeafCurtain";
import HeroLeaves from "../components/landing/HeroLeaves";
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
        url: "/photos/r2/solola-1920.webp",
        width: 1920,
        height: 1280,
        alt: "Amanecer sobre los volcanes de Sololá, Guatemala",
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

function LeafIcon({ size = 20 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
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
      <path
        d="M4.5 20C8 14.5 12 10.5 18 6.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BeanPreview() {
  return (
    <span className="bean-preview" aria-hidden="true">
      <svg viewBox="0 0 96 96" width="96" height="96" focusable="false">
        <g transform="rotate(-20 48 48)">
          <ellipse
            cx="48"
            cy="48"
            rx="26"
            ry="36"
            fill="var(--cream-2)"
            stroke="var(--coffee)"
            strokeWidth="3"
          />
          <path
            d="M48 14c-9 10 9 20 0 30s9 24 0 38"
            fill="none"
            stroke="var(--coffee)"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </span>
  );
}

export default function LandingPage() {
  return (
    <main className={`r2 ${fraunces.variable}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <LeafCurtain />

      <section className="r2-hero" aria-label="AgroAlerta">
        <Image
          className="r2-hero-photo"
          src="/photos/r2/solola-1920.webp"
          alt="Amanecer sobre los volcanes de Sololá, Guatemala"
          width={1920}
          height={1280}
          sizes="100vw"
          priority
          fetchPriority="high"
          loading="eager"
        />
        <div className="r2-hero-veil" aria-hidden="true" />

        <header className="r2-header">
          <div className="r2-header-in">
            <Link href="/" className="r2-brand" aria-label="AgroAlerta, inicio">
              <Logo size={32} />
              <span className="r2-brand-word">AgroAlerta</span>
            </Link>
            <nav className="r2-nav" aria-label="Secciones de la página">
              <a href="#app-demo">Cómo funciona</a>
              <a href="#importa">Por qué</a>
              <a href="#preguntas">Preguntas</a>
            </nav>
            <Link href="/app" className="btn-fill r2-header-cta" data-curtain>
              Abrir la app
            </Link>
          </div>
        </header>

        <div className="r2-hero-body">
          <p className="r2-eyebrow">En el teléfono, también sin señal</p>
          <h1>
            AgroAlerta te ayuda a detectar la roya antes de que te cueste la
            cosecha.
          </h1>
          <div className="r2-hero-actions">
            <Link href="/app" className="btn-fill" data-curtain>
              Probar con una hoja
            </Link>
            <a href="#cerro" className="r2-btn-ghost">
              Ver cómo funciona
            </a>
          </div>
        </div>

        <HeroLeaves />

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

      <Reveal
        as="section"
        id="cerro"
        className="r2-cerro"
        ariaLabel="Del cerro a la hoja"
      >
        <div className="r2-cerro-head">
          <h2>Del cerro a la hoja.</h2>
          <p className="r2-lead">
            Bajá un poco. Del cafetal entero llegamos a la mancha que hay que
            mirar hoy.
          </p>
        </div>
        <div className="r2-cerro-stage">
          <div className="r2-cerro-layer r2-cerro-farm">
            <Image
              src="/photos/r2/cafetal-ladera-1136.webp"
              alt="Ladera con hileras de café en el valle de Orosí"
              width={1136}
              height={852}
              sizes="100vw"
            />
          </div>
          <div className="r2-cerro-layer r2-cerro-leaf">
            <Image
              src="/photos/r2/hoja-roya-1400.webp"
              alt="Hoja de café con manchas de roya, sostenida con la mano"
              width={1400}
              height={1050}
              sizes="100vw"
            />
            <span className="r2-box r2-box-a">
              <span className="r2-box-tag">Roya · ejemplo</span>
            </span>
            <span className="r2-box r2-box-b">
              <span className="r2-box-tag">Envés</span>
            </span>
            <p className="r2-cerro-note">
              Imagen de ejemplo. Las cajas son ilustrativas.
            </p>
          </div>
        </div>
      </Reveal>

      <section id="importa" className="r2-importa">
        <Image
          className="r2-importa-photo"
          src="/photos/r2/cosecha-1920.webp"
          alt="Caficultor cortando cerezas de café en la ladera"
          width={1920}
          height={1280}
          sizes="100vw"
        />
        <div className="r2-importa-veil" aria-hidden="true" />
        <div className="r2-importa-in">
          <h2>Por eso hay que cuidarlo a tiempo.</h2>
          <div className="r2-stats">
            <article className="r2-stat glass">
              <p className="r2-stat-num">15%</p>
              <p className="r2-stat-txt">
                menos café oro en la cosecha 2012-13, frente a la anterior.
              </p>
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
              <p className="r2-stat-txt">
                del parque cafetalero tenía roya en ese ciclo.
              </p>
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
              <p className="r2-stat-txt">
                empleos al año, y 125 000 familias productoras.
              </p>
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

      <section id="app-demo" className="r2-app">
        <div className="r2-wrap">
          <h2>Escaneá. Mirá. Actuá.</h2>
          <p className="r2-lead">Tres pasos, en el teléfono. Sin cuenta.</p>
          <div className="r2-phones">
            <figure className="r2-step">
              <div className="r2-phone">
                <div className="r2-screen r2-screen-scan">
                  <BeanPreview />
                  <p className="r2-screen-title">Escanear una hoja</p>
                </div>
              </div>
              <figcaption>Escanear</figcaption>
            </figure>
            <figure className="r2-step">
              <div className="r2-phone">
                <div className="r2-screen r2-screen-result">
                  <Image
                    src="/photos/r2/hoja-roya-800.webp"
                    alt="Hoja de café con manchas de roya, ejemplo de resultado"
                    width={800}
                    height={600}
                    sizes="240px"
                  />
                  <div className="r2-screen-pad">
                    <span className="r2-lights" aria-label="Semáforo: atención">
                      <i className="r2-light r2-light-ok" />
                      <i className="r2-light r2-light-warn is-on" />
                      <i className="r2-light r2-light-danger" />
                    </span>
                    <p className="r2-screen-title">
                      Parece roya · Revisá el envés.
                    </p>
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

      <section id="cierre" className="r2-cierre">
        <Image
          className="r2-cierre-photo"
          src="/photos/r2/solola-ocaso-1920.webp"
          alt="Los volcanes de Sololá al caer la luz"
          width={1920}
          height={1280}
          sizes="100vw"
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
            Hackathon Build and Pitch 2026, Universidad del Valle de Guatemala.
            Equipo: Emerson Sontay y HoE18adk. Se construyó con ayuda de
            herramientas de IA.
          </p>

          <div id="preguntas" className="r2-faq">
            <h2 className="r2-end-title">Preguntas</h2>
            {FAQS.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>

          <footer className="r2-footer">
            <p>
              Fotos: paisajes y cosecha de archivo del proyecto (Sololá, valle
              de Orosí y corta de cerezas); hoja con roya de la colección de
              imágenes del modelo. Imágenes usadas con fines de demostración.
            </p>
            <p>
              Modelo ConvNeXt de IXR, licencia CC-BY-4.0. Las cifras citadas
              arriba pertenecen a sus fuentes.
            </p>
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
