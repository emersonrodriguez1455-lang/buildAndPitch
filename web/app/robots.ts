export const dynamic = "force-static";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/app"] },
    sitemap: "https://agroalerta-emersonrodriguez1455-4551.vercel.app/sitemap.xml",
  };
}
