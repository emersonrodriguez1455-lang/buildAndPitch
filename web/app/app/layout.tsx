import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "../app.css";
import "../app-r5.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Tu café",
  robots: { index: false, follow: false },
};

export default function AppSectionLayout({ children }: { children: React.ReactNode }) {
  return <div className={archivo.variable}>{children}</div>;
}
