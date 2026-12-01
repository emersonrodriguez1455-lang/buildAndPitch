import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "../components/brand/Logo";
import { CLASSES } from "../lib/catalog";
import { GUIAS } from "../lib/guias";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  description: "AgroAlerta AI mira la hoja de café en el teléfono, con o sin señal. Hecho en la UVG. Sin precios.",
  openGraph: {
    title: "AgroAlerta AI",
    description: "Mirá la hoja. Cuidá el café.",
    locale: "es_GT",
    type: "website",
    url: "https://agroalerta.vercel.app",
  },
};

const faq = [
  ["¿Funciona sin internet?", "La primera vez se baja el modelo. Después la foto se mira en el teléfono. Si el aparato es justo y no hay modelo ligero, la foto espera a la señal."],
  ["¿Es un diagnóstico de laboratorio?", "No. Es una orientación para mirar la mata y llamar al técnico."],
  ["¿Dónde quedan mis fotos?", "En tu teléfono. Podés sacar un respaldo. El servidor no arma tu historial."],
  ["¿Detecta la broca?", "No. La broca está en el grano. Esta herramienta mira hojas."],
  ["¿Qué modelo usa?", "ConvNeXt en el teléfono, en versión int8, y el mismo modelo en el servidor como segunda opinión. Licencia CC-BY-4.0, crédito IXR."],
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
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="flex items-center justify-between bg-parchment px-5 py-4">
        <Logo word size={40} />
        <Link className="btn-primary" href="/app">Probar</Link>
      </header>

      <section className="hero-split">
        <div className="hero-copy">
          <p className="eyebrow">Guatemala · en la parcela</p>
          <h1 className="font-display text-[clamp(3.2rem,7vw,6rem)] leading-[0.92]">Mirá la hoja. Cuidá el café.</h1>
          <p className="max-w-[36ch] text-xl">Una orientación en el teléfono. También cuando no hay señal.</p>
          <Link className="btn-paper w-fit" href="/app">Probar AgroAlerta AI</Link>
        </div>
        <img className="hero-photo" src="/photos/cerezas.jpg" alt="Cerezas de café maduras, rojas y verdes, en la mata" width={1280} height={853} fetchPriority="high" />
      </section>

      <section className="mx-auto grid max-w-5xl gap-8 px-5 py-16 md:grid-cols-[1fr_1.1fr] md:items-end">
        <p className="pull">15%</p>
        <div className="grid gap-3">
          <h2 className="font-display text-3xl">La roya ya mostró lo que puede</h2>
          <p>En la cosecha 2012-13, Anacafé reportó cerca de 15% menos café oro (de unos 4.8 a 4.1 millones de quintales) y roya en alrededor del 70% del parque. <a className="underline" href="https://reliefweb.int/report/guatemala/roya-del-caf%C3%A9-se-propaga-nuevas-%C3%A1reas">Fuente</a>.</p>
        </div>
      </section>

      <section className="photo-band">
        <img src="/photos/roya.jpg" alt="Envés de una hoja de café con polvo anaranjado de roya" width={1280} height={960} loading="lazy" />
        <div>
          <p className="eyebrow">El problema</p>
          <h2 className="font-display text-4xl">El polvo anaranjado está en el envés.</h2>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-2 px-5 py-16">
        <h2 className="font-display text-3xl">Cómo funciona</h2>
        <ol className="rule-list text-2xl">
          <li>01 — Sacá la foto de una hoja entera, con luz.</li>
          <li>02 — Mirá el color: bien, vigilar o actuar.</li>
          <li>03 — Hacé el paso de hoy y volvé en unos días.</li>
        </ol>
      </section>

      <section className="bg-ink px-5 py-16 text-paper">
        <div className="mx-auto grid max-w-5xl gap-4 md:grid-cols-2">
          <h2 className="font-display text-4xl">Funciona sin internet</h2>
          <p>La primera vez el teléfono baja el modelo que le queda bien: el completo, unos 48 MB, o el ligero si el aparato es justo. Después la foto no necesita señal. Si el modelo ligero no está, la foto espera y el servidor la mira al volver la red. No inventamos un nombre.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-4 px-5 py-16">
        <h2 className="font-display text-3xl">Qué puede orientar</h2>
        <p>Siete clases. Es una pista, no un laboratorio. <Link className="underline" href="/guias/enfermedades-del-cafe">Leé la guía</Link>.</p>
        <ul className="rule-list">
          {Object.values(CLASSES).map((item) => (
            <li key={item.label} className="text-2xl">{item.label}</li>
          ))}
        </ul>
      </section>

      <section className="grid md:grid-cols-2">
        <img src="/photos/mano.jpg" alt="Mano abierta con cerezas de café recién cortadas" width={1280} height={715} className="h-full w-full object-cover" loading="lazy" />
        <div className="grid content-center gap-6 bg-paper px-6 py-12">
          <h2 className="font-display text-4xl">Para quién</h2>
          <p className="text-2xl">Tengo mi parcela. Un botón grande.</p>
          <p className="text-2xl">Manejo varias fincas. Elijo de cuál es la hoja.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-3xl gap-3 px-5 py-16">
        <h2 className="font-display text-3xl">Tus datos son tuyos</h2>
        <p>No hay cuenta. El historial vive en el aparato. En Ajustes se saca un respaldo por si el teléfono se pierde.</p>
      </section>

      <section className="photo-band">
        <img src="/photos/cafetal.jpg" alt="Cafetal bajo sombra en Guatemala" width={1082} height={1600} loading="lazy" />
        <div>
          <p className="eyebrow">Ejemplo inventado</p>
          <h2 className="font-display text-4xl">Finca Los Pinos, Chimaltenango. Este mes va mejor.</h2>
        </div>
      </section>

      <section className="mx-auto grid max-w-3xl gap-3 px-5 py-16">
        <h2 className="font-display text-3xl">La ciencia, con sus límites</h2>
        <p>En el teléfono va ConvNeXt-Small en int8, unas 48 MB. No viaja el archivo en fp32. Si el teléfono es justo, se intenta un modelo de unos 5 MB; ese archivo todavía no está entrenado, y entonces la foto espera al servidor.</p>
        <p>El servidor usa el mismo ConvNeXt como segunda opinión, siempre que haya señal. Crédito CC-BY-4.0 a Multi-crop disease models, IXR (agritechixr). Los autores reportan 94.7% en su propio set. AgroAlerta no repitió esa prueba. Cercospora, en esa tabla, casi no se reconoce.</p>
        <p>Paper de contexto: DOI 10.3390/s24248018. Guías de <Link className="underline" href="/guias/roya-del-cafe">roya</Link>, <Link className="underline" href="/guias/ojo-de-gallo">ojo de gallo</Link>, <Link className="underline" href="/guias/broca-del-cafe">broca</Link> y <Link className="underline" href="/guias/diagnostico-de-hojas-de-cafe">la foto</Link>.</p>
      </section>

      <section className="bg-[#f3e0c8] px-5 py-16">
        <div className="mx-auto grid max-w-3xl gap-3">
          <h2 className="font-display text-3xl">De un hackathon en la UVG</h2>
          <p>Hackathon Build and Pitch 2026, Universidad del Valle de Guatemala, campus zona 15. Equipo: Emerson Sontay y HoE18adk. Se construyó con ayuda de herramientas de IA.</p>
        </div>
      </section>

      <section className="mx-auto grid max-w-3xl gap-2 px-5 py-16">
        <h2 className="font-display text-3xl">Preguntas</h2>
        {faq.map(([q, a]) => (
          <details key={q} className="border-b border-[#e4d3bc] py-3">
            <summary className="cursor-pointer text-xl">{q}</summary>
            <p className="pt-2">{a}</p>
          </details>
        ))}
      </section>

      <section className="bg-cherry px-5 py-20 text-paper">
        <div className="mx-auto grid max-w-3xl gap-4">
          <h2 className="font-display text-5xl">Llevá AgroAlerta a la parcela</h2>
          <Link className="btn-paper w-fit" href="/app">Probar AgroAlerta AI</Link>
        </div>
      </section>

      <footer className="grid gap-3 px-5 py-8 text-base">
        <p>AgroAlerta AI · Guatemala · sin precios en esta página.</p>
        <p>Fotos: Wikimedia Commons — cerezas (Coffee Ripe Berries Red), roya (Hemileia vastatrix, Scot Nelson), mano (Hand holding coffee cherries), cafetal (Canopy, traditional shade coffee, Guatemala). Modelo: CC-BY-4.0, IXR.</p>
        <ul className="flex flex-wrap gap-3">
          {GUIAS.map((guia) => (
            <li key={guia.slug}><Link className="underline" href={`/guias/${guia.slug}`}>{guia.title}</Link></li>
          ))}
        </ul>
      </footer>
    </main>
  );
}
