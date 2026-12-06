import type { CSSProperties } from "react";

export function TextReveal({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={`r4-text-reveal ${className}`.trim()}>
      {words.map((word, i) => {
        const start = Math.round((i / words.length) * 25);
        const end = 20 + Math.round((i / words.length) * 20);
        const style = {
          "--word-start": `${start}%`,
          "--word-end": `${end}%`,
        } as CSSProperties;
        return (
          <span key={`${word}-${i}`} style={style}>
            {word}
            {i < words.length - 1 ? " " : ""}
          </span>
        );
      })}
    </span>
  );
}
