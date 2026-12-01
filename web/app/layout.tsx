import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { RegisterSW } from "../components/pwa/RegisterSW";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display", display: "swap" });
const body = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://agroalerta.vercel.app"),
  title: { default: "AgroAlerta AI", template: "%s · AgroAlerta AI" },
  description: "Orientación para hojas de café en el teléfono, también sin señal. Hecho en Guatemala.",
  applicationName: "AgroAlerta AI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-GT" className={`${display.variable} ${body.variable}`}>
      <body className="font-sans antialiased">
        {children}
        <RegisterSW />
      </body>
    </html>
  );
}
