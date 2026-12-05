"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

const KEY = "r2curtain";
const DURATION = 700;

function reducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function seen(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen(): void {
  try {
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    /* almacenamiento no disponible: la cortina simplemente no persiste */
  }
}

export default function LeafCurtain() {
  const router = useRouter();
  const pathname = usePathname();
  const [on, setOn] = useState(false);
  const timers = useRef<number[]>([]);
  const pending = useRef<string | null>(null);
  const busy = useRef(false);

  const clearTimers = useCallback(() => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  }, []);

  const finish = useCallback(() => {
    clearTimers();
    const target = pending.current;
    pending.current = null;
    busy.current = false;
    setOn(false);
    if (target && target !== pathname) {
      router.push(target);
    }
  }, [clearTimers, pathname, router]);

  const play = useCallback(
    (target: string | null) => {
      if (busy.current) return;
      if (reducedMotion() || seen()) {
        if (target) router.push(target);
        return;
      }
      busy.current = true;
      pending.current = target;
      markSeen();
      setOn(true);
      timers.current.push(window.setTimeout(finish, DURATION));
    },
    [finish, router]
  );

  // Una vez al cargar la landing.
  useEffect(() => {
    if (reducedMotion() || seen()) return;
    play(null);
    return () => {
      clearTimers();
      busy.current = false;
    };
    // Solo al montar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Intercepta cualquier link a /app dentro de la landing.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const node = event.target;
      if (!(node instanceof Element)) return;
      const anchor = node.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href") ?? "";
      if (href !== "/app" && !href.startsWith("/app?") && !href.startsWith("/app#")) {
        return;
      }
      if (reducedMotion() || seen()) return; // navegación normal de Next
      event.preventDefault();
      play(href);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [play]);

  return (
    <div
      className={`r2-curtain${on ? " is-on" : ""}`}
      aria-hidden={!on}
      role={on ? "dialog" : undefined}
      aria-label={on ? "Abriendo AgroAlerta" : undefined}
    >
      <div className="r2-curtain-leaves" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" focusable="false">
          <path
            d="M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z"
            fill="currentColor"
          />
          <path
            d="M4.5 20C8 14.5 12 10.5 18 6.5"
            stroke="#F7F3EC"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        <svg viewBox="0 0 24 24" fill="none" focusable="false">
          <path
            d="M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z"
            fill="currentColor"
          />
          <path
            d="M4.5 20C8 14.5 12 10.5 18 6.5"
            stroke="#F7F3EC"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
        <svg viewBox="0 0 24 24" fill="none" focusable="false">
          <path
            d="M20 4C10 4 4 8.5 4 15c0 2.6 1.7 4.6 4.2 4.9C15.5 20.7 20 14 20 4Z"
            fill="currentColor"
          />
          <path
            d="M4.5 20C8 14.5 12 10.5 18 6.5"
            stroke="#F7F3EC"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {on ? (
        <button type="button" className="r2-curtain-skip" onClick={finish}>
          Saltar
        </button>
      ) : null}
    </div>
  );
}
