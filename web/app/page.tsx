import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "../components/brand/Logo";
import { HeroLeaf } from "../components/landing/HeroLeaf";
import { CLASSES } from "../lib/catalog";
import { GUIAS } from "../lib/guias";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: "AgroAlerta AI orienta sobre hojas de café en el teléfono, también sin señal. Hecho en la UVG, sin precios y sin guardar tus fotos en un servidor.",
  openGraph: {
    title: "AgroAlerta AI",
    description: "Mirá la hoja. Cuidá el café. También sin señal.",
    locale: "es_GT",
    type: "website",
    url: "https://agroalerta.vercel.app",
  },
};

const faq = [
  ["¿Funciona sin internet?", "La foto se guarda en el teléfono. La segunda opinión espera a que vuelva la señal."],
  ["¿Es un diagnóstico de laboratorio?", "No. Es una orientación para mirar la mata y llamar al técnico si hace falta."],
  ["¿Dónde quedan mis fotos?", "En tu teléfono. Podés sacar un respaldo. El servidor no arma tu historial."],
  ["¿Detecta la broca?", "No. La broca está en el grano. Esta herramienta mira hojas."],
  ["¿Qué modelo usa?", "La segunda opinión es ConvNeXt, licencia CC-BY-4.0, crédito IXR. El modelo chico del teléfono todavía no está."],
  ["¿Tiene costo en esta página?", "No publicamos precios."],
];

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
      },
      {
        "@type": "Organization",
        name: "AgroAlerta AI",
        url: "https://agroalerta.vercel.app",
        description: "Equipo del Hackathon Build and Pitch 2026 en la Universidad del Valle de Guatemala.",
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      },
    ],
  };

  return (
    <main className="mx-auto grid max-w-5xl gap-16 px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="flex items-center justify-between">
        <Logo word size={44} />
        <Link className="btn-primary" href="/app">Probar AgroAlerta AI</Link>
      </header>

      <section className="grid items-center gap-8 md:grid-cols-[1.2fr_.8fr]">
        <div className="grid max-w-[68ch] gap-4">
          <h1 className="font-display text-[clamp(2.4rem,6vw,4.6rem)] leading-tight">Mirá la hoja. Cuidá el café.</h1>
          <p className="text-xl">Una orientación en el teléfono, también sin señal. Para quien tiene una parcela o varias fincas.</p>
          <Link className="btn-primary w-fit" href="/app">Probar AgroAlerta AI</Link>
        </div>
        <HeroLeaf />
      </section>

      <section className="grid gap-4">
        <h2 className="font-display text-3xl">La roya no avisa con tiempo</h2>
        <p>En la cosecha 2012-13, Anacafé reportó unos 4.1 millones de quintales oro frente a 4.8 del ciclo anterior: cerca de 15 % menos, con roya en alrededor del 70 % del parque. <a className="underline" href="https://reliefweb.int/report/guatemala/roya-del-caf%C3%A9-se-propaga-nuevas-%C3%A1reas">Fuente</a>.</p>
        <p>Hoy el técnico no siempre está en la finca el mismo día. Una foto a tiempo no cura la mata, pero dice a quién visitar primero.</p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {["Sacá la foto de una hoja.", "Mirá el color: bien, vigilar o actuar.", "Hacé el paso de hoy y volvé en unos días."].map((step, i) => (
          <article key={step} className="card"><h2 className="font-display text-2xl">{i + 1}</h2><p>{step}</p></article>
        ))}
      </section>

      <section className="card">
        <h2 className="font-display text-3xl">Funciona sin internet</h2>
        <p>En la finca a veces no hay señal. La foto se queda en el teléfono. Cuando vuelve la red, se puede pedir una segunda opinión. Si no hay modelo listo, no inventamos un nombre de enfermedad.</p>
      </section>

      <section className="grid gap-4">
        <h2 className="font-display text-3xl">Qué puede orientar</h2>
        <p>Siete clases. Es una pista, no un laboratorio. <Link className="underline" href="/guias/enfermedades-del-cafe">Leé la guía</Link>.</p>
        <ul className="grid gap-2 sm:grid-cols-2">
          {Object.values(CLASSES).map((item) => (
            <li key={item.label} className="card">{item.label}</li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <article className="card"><h2 className="text-2xl">Tengo mi parcela</h2><p>Un botón grande y una sola hoja de ruta.</p></article>
        <article className="card"><h2 className="text-2xl">Manejo varias fincas</h2><p>Elegís la finca antes de guardar la foto.</p></article>
      </section>

      <section>
        <h2 className="font-display text-3xl">Tus datos son tuyos</h2>
        <p>No hay cuenta. El historial vive en el aparato. En Ajustes se saca un respaldo por si el teléfono se pierde.</p>
      </section>

      <section className="card bg-ok">
        <h2 className="font-display text-3xl">Mi café, con un ejemplo inventado</h2>
        <p>Finca Los Pinos, Chimaltenango. Este mes va mejor: la última hoja de ejemplo se ve sana. No es una finca real.</p>
      </section>

      <section className="grid max-w-[68ch] gap-3">
        <h2 className="font-display text-3xl">La ciencia, con sus límites</h2>
        <p>La segunda opinión usa el clasificador ConvNeXt publicado en Hugging Face por IXR (agritechixr), licencia CC-BY-4.0. Hay que citar también los datos LeafNet.</p>
        <p>Los autores reportan 94.7 % de exactitud y macro-F1 0.809 en 506 fotos de su propio set. AgroAlerta no repitió esa prueba. En esa tabla, Cercospora casi no se reconoce. El paper de contexto es el DOI 10.3390/s24248018; no copiamos ese aparato.</p>
        <p>El modelo chico para el teléfono no está entrenado: faltó GPU y un set medido. Mientras tanto, la foto espera en el teléfono. Más detalle en las guías de <Link className="underline" href="/guias/roya-del-cafe">roya</Link>, <Link className="underline" href="/guias/ojo-de-gallo">ojo de gallo</Link>, <Link className="underline" href="/guias/broca-del-cafe">broca</Link> y <Link className="underline" href="/guias/diagnostico-de-hojas-de-cafe">cómo tomar la foto</Link>.</p>
      </section>

      <section>
        <h2 className="font-display text-3xl">De un hackathon en la UVG</h2>
        <p>AgroAlerta nació en el Hackathon Build and Pitch 2026, Universidad del Valle de Guatemala, campus zona 15, track de deep tech. El equipo: Emerson Sontay y HoE18adk. El producto se construyó con ayuda de herramientas de IA; no decimos que el código se escribió a mano.</p>
      </section>

      <section className="grid gap-2">
        <h2 className="font-display text-3xl">Preguntas</h2>
        {faq.map(([q, a]) => (
          <details key={q} className="card">
            <summary className="cursor-pointer text-xl">{q}</summary>
            <p className="pt-2">{a}</p>
          </details>
        ))}
      </section>

      <section className="grid gap-4">
        <h2 className="font-display text-4xl">Llevá AgroAlerta a la parcela</h2>
        <Link className="btn-primary w-fit" href="/app">Probar AgroAlerta AI</Link>
      </section>

      <footer className="grid gap-2 border-t border-line py-6 text-base">
        <p>AgroAlerta AI · Guatemala · sin precios en esta página.</p>
        <p>Modelo: CC-BY-4.0, Multi-crop disease models, IXR (agritechixr).</p>
        <ul className="flex flex-wrap gap-3">
          {GUIAS.map((guia) => (
            <li key={guia.slug}><Link className="underline" href={`/guias/${guia.slug}`}>{guia.title}</Link></li>
          ))}
        </ul>
      </footer>
    </main>
  );
}
