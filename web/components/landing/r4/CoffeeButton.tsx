import Link from "next/link";
import type { ReactNode } from "react";

export function CoffeeButton({
  href,
  children,
  size = "md",
  onPhoto = false,
}: {
  href: string;
  children: ReactNode;
  size?: "md" | "sm";
  onPhoto?: boolean;
}) {
  const className = [
    "r4-btn",
    size === "sm" ? "r4-btn-sm" : "",
    onPhoto ? "r4-btn-photo" : "",
  ]
    .filter(Boolean)
    .join(" ");
  const inner = (
    <>
      <span className="r4-liquid" aria-hidden="true">
        <span className="r4-wave r4-wave-a" />
        <span className="r4-wave r4-wave-b" />
      </span>
      <span className="r4-btn-label">{children}</span>
    </>
  );
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {inner}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {inner}
    </a>
  );
}
