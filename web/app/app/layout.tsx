import type { Metadata } from "next";
import "../app.css";

export const metadata: Metadata = {
  title: "Tu café",
  robots: { index: false, follow: false },
};

export default function AppSectionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
