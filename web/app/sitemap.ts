export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { GUIAS } from "../lib/guias";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://agroalerta-emersonrodriguez1455-4551.vercel.app";
  return [
    { url: base, changeFrequency: "weekly", priority: 1 },
    ...GUIAS.map((guia) => ({ url: `${base}/guias/${guia.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
