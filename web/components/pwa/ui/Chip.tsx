export function Chip({ tone, children }: { tone?: "neutral" | "ok" | "watch" | "act"; children: React.ReactNode }) {
  return <span className={`aa4-chip aa4-chip-${tone ?? "neutral"}`}>{children}</span>;
}
