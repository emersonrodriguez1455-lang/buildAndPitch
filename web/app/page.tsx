import Link from "next/link";
import { Logo } from "../components/brand/Logo";

export default function HomePage() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-3xl content-center gap-6 px-4">
      <Logo size={72} word />
      <h1 className="font-display text-5xl">Mirá la hoja. Cuidá el café.</h1>
      <p className="text-xl">La landing completa va en el siguiente paso. La app ya camina sin señal.</p>
      <Link className="btn-primary w-fit" href="/app">Probar AgroAlerta AI</Link>
    </main>
  );
}
