import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AgroAlerta AI",
    short_name: "AgroAlerta",
    description: "Orientación de hojas de café, en tu teléfono.",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#F7F1E8",
    theme_color: "#0E3D28",
    lang: "es-GT",
    icons: [
      { src: "/brand/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
