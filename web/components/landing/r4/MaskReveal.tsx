import type { ReactNode } from "react";

export function MaskReveal({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <figure className={`r4-mask ${className}`.trim()}>{children}</figure>;
}
