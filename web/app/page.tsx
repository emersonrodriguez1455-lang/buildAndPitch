import type { Metadata } from "next";
import { Archivo, Fraunces } from "next/font/google";
import "./landing.css";
import "./landing-how.css";
import "./landing-r5.css";
import { LeafIntro } from "../components/landing/r4/LeafIntro";
import { Nav } from "../components/landing/r4/Nav";
import { Hero } from "../components/landing/r4/Hero";
import { Problem } from "../components/landing/r4/Problem";
import { WhoFor } from "../components/landing/r4/WhoFor";
import { WhatItDoes } from "../components/landing/r4/WhatItDoes";
import { HowItWorks } from "../components/landing/r4/HowItWorks";
import { Benefits } from "../components/landing/r4/Benefits";
import { Diseases } from "../components/landing/r4/Diseases";
import { AppDemo } from "../components/landing/r4/AppDemo";
import { Stats } from "../components/landing/r4/Stats";
import { Offline } from "../components/landing/r4/Offline";
import { Faq } from "../components/landing/r4/Faq";
import { FinalCta } from "../components/landing/r4/FinalCta";
import { ApkDownload } from "../components/landing/r4/ApkDownload";
import "./landing-apk.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-archivo",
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
    q: "¿Reemplaza al técnico?",
    a: "No. Te ayuda a ver a tiempo y te dice qué hacer hoy. Si el caso es grave, te recomienda traer a un experto.",
  },
  {
    q: "¿Necesito internet?",
    a: "No. La app revisa la foto dentro de tu teléfono, sin señal. Internet solo sirve para bajar la app y, si querés, un modelo mejorado opcional.",
  },
  {
    q: "¿Qué tan seguro es el resultado?",
    a: "Siempre te mostramos el porcentaje de seguridad. En el campo los modelos fallan más que en pruebas; si dudás, sacá otra foto.",
  },
  {
    q: "¿Guardan mi ubicación?",
    a: "Solo si vos lo permitís. La ubicación se guarda con cada foto, en tu teléfono, para que sepás en qué parte de la finca estaba la mancha. Podés quitar el permiso cuando querás.",
  },
  {
    q: "¿Cuánto cuesta?",
    a: "Es un proyecto en desarrollo y por ahora es gratis.",
  },
  {
    q: "¿Sirve para fincas con trabajadores?",
    a: "Viene pronto: tus empleados toman la foto y vos la mandás a revisar donde más importa.",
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

export default function LandingPage() {
  return (
    <main className={`r4 ${fraunces.variable} ${archivo.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <LeafIntro />
      <Nav />
      <Hero />
      <Problem />
      <WhoFor />
      <WhatItDoes />
      <HowItWorks />
      <Benefits />
      <Diseases />
      <AppDemo />
      <Stats />
      <Offline />
      <ApkDownload />
      <Faq />
      <FinalCta />
    </main>
  );
}

