import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import { RegisterSW } from "../components/pwa/RegisterSW";
import "./globals.css";

const body = Outfit({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://agroalerta-emersonrodriguez1455-4551.vercel.app"),
  title: { default: "AgroAlerta AI", template: "%s · AgroAlerta AI" },
  description: "Orientación para hojas de café en el teléfono, también sin señal. Hecho en Guatemala.",
  applicationName: "AgroAlerta AI",
  icons: {
    icon: [
      { url: "/brand/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/brand/favicon.svg", type: "image/svg+xml" },
    ],
    apple: { url: "/brand/apple-touch.png", sizes: "180x180" },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-GT" className={body.variable}>
      <body className="font-sans antialiased">
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
