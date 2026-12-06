// AgroAlerta v2 — logo como <img> (SVG optimizado en /public/brand, cacheable, 0 KB extra de JS).
// Copiar final-v2/logo/*.svg a public/brand/. size = ALTURA en px.
// word=true → horizontal con lema; compact=true → horizontal SIN lema (headers 20–32 px); stacked=true → apilado; por defecto el símbolo solo. tone="dark" para fondos oscuros.
type Tone = "light" | "dark";
const RATIO = {"simbolo": 1.4186, "horizontal": 4.0827, "apilado": 1.2239, "compacto": 5.0782} as const;
export function Logo({ size = 40, word = false, compact = false, stacked = false, pill = false, tone = "light", className, priority = false }: { size?: number; word?: boolean; compact?: boolean; stacked?: boolean; pill?: boolean; tone?: Tone; className?: string; priority?: boolean }) {
  const kind = stacked ? "apilado" : compact ? "compacto" : word ? "horizontal" : "simbolo";
  const src = `/brand/agroalerta-${kind}-${tone === "dark" ? "oscuro" : "claro"}.svg`;
  return (
    <span className={className} style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="AgroAlerta" height={size} width={Math.round(size * RATIO[kind])} decoding="async" loading={priority ? "eager" : "lazy"} style={{ height: size, width: "auto" }} />
      {pill ? <span className="ai-pill">AI</span> : null}
    </span>
  );
}
export default Logo;
