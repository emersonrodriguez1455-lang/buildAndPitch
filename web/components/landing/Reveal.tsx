"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

type SharedObserver = {
  observer: IntersectionObserver;
  targets: Map<Element, () => void>;
};

let shared: SharedObserver | null = null;

function getObserver(): SharedObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    return null;
  }
  if (shared) return shared;
  const targets = new Map<Element, () => void>();
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const cb = targets.get(entry.target);
        if (cb) cb();
        targets.delete(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.15 }
  );
  shared = { observer, targets };
  return shared;
}

function prefersReduced(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type RevealProps = {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
  id?: string;
  ariaLabel?: string;
  style?: CSSProperties;
};

export default function Reveal({
  children,
  className = "",
  as = "div",
  id,
  ariaLabel,
  style,
}: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReduced()) {
      setInView(true);
      return;
    }
    const io = getObserver();
    if (!io) {
      setInView(true);
      return;
    }
    io.targets.set(el, () => setInView(true));
    io.observer.observe(el);
    return () => {
      io.targets.delete(el);
      io.observer.unobserve(el);
    };
  }, []);

  const Tag = as;
  const cls = `rv${inView ? " is-in" : ""}${className ? ` ${className}` : ""}`;

  return (
    <Tag
      // Ref compatible con los tres tags permitidos.
      ref={ref as never}
      id={id}
      aria-label={ariaLabel}
      className={cls}
      style={style}
    >
      {children}
    </Tag>
  );
}
