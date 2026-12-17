import type { NextConfig } from "next";

// AGRO_APK=1 → exportación estática para empaquetar el APK con Capacitor (scripts/build-apk-web.mjs).
const isApk = process.env.AGRO_APK === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  ...(isApk
    ? { output: "export" as const, images: { unoptimized: true }, trailingSlash: true }
    : {
        async headers() {
          // El APK baja el modelo mejorado (opcional) como archivo estático: CORS abierto solo para /models.
          return [
            {
              source: "/models/:file*",
              headers: [
                { key: "Access-Control-Allow-Origin", value: "*" },
                { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
              ],
            },
          ];
        },
      }),
};

export default nextConfig;
