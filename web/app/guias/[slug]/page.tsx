import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GUIAS, guiaBySlug } from "../../../lib/guias";

export function generateStaticParams() {
  return GUIAS.map((guia) => ({ slug: guia.slug }));
}

export function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return params.then(({ slug }) => {
    const guia = guiaBySlug(slug);
    if (!guia) return { title: "Guía" };
    return {
      title: guia.title,
      description: guia.description,
      alternates: { canonical: `/guias/${guia.slug}` },
    };
  });
}

export default async function GuiaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guia = guiaBySlug(slug);
  if (!guia) notFound();
  return (
    <article className="mx-auto grid max-w-3xl gap-4 px-4 py-10">
      <Link href="/" className="text-leaf">Inicio</Link>
      <h1 className="font-display text-4xl">{guia.title}</h1>
      {guia.paragraphs.map((paragraph) => (
        <p key={paragraph.slice(0, 24)}>{paragraph}</p>
      ))}
      <Link className="btn-primary w-fit" href="/app">Probar AgroAlerta AI</Link>
    </article>
  );
}
