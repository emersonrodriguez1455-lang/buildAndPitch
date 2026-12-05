"use client";

import {
  createElement,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";

type RevealProps = {
  as?: string;
  className?: string;
  delay?: number;
  children?: ReactNode;
};

let observer: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
    return null;
  }
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer?.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
    );
  }
  return observer;
}

export function Reveal({ as = "div", className, delay = 0, children }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const root = el.closest(".hb");
    root?.classList.add("js-ready");

    const io = getObserver();
    if (!io) {
      el.classList.add("is-in");
      return;
    }

    io.observe(el);
    return () => {
      io.unobserve(el);
    };
  }, []);

  const classes = ["rv", className].filter(Boolean).join(" ");
  const style: CSSProperties = { "--d": `${delay}ms` } as CSSProperties;

  return createElement(as, { ref, className: classes, style }, children);
}
