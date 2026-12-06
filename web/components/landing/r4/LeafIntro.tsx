"use client";

import { useEffect, useRef, useState } from "react";

/**
 * L1 · Cortina de hojas reales (recortes WebP con alfa de fotos CC, ver CREDITOS).
 * Se pinta cerrada desde el HTML del servidor para que no haya destello del hero;
 * un script en línea la oculta antes del primer pintado si ya se vio en la sesión,
 * si el usuario pidió menos movimiento o si tiene ahorro de datos.
 */
const LEAVES = [
  { name: "hoja-racimo-arriba", cls: "r4-leaf-racimo-arriba" },
  { name: "hoja-racimo-izq", cls: "r4-leaf-racimo-izq" },
  { name: "hoja-racimo-der", cls: "r4-leaf-racimo-der" },
  { name: "hoja-par-izq", cls: "r4-leaf-par-izq" },
  { name: "hoja-par-der", cls: "r4-leaf-par-der" },
] as const;

const KEY = "r4-leaves";
const OPEN_MS = 1100 + 160 + 120; // duración + mayor retraso + margen

const SKIP_SCRIPT = `(function(){try{var d=document.currentScript&&document.currentScript.previousElementSibling;if(!d)return;var q=location.search.indexOf("hojas=pausa")>-1;var s=!q&&(sessionStorage.getItem("${KEY}")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches||(navigator.connection&&navigator.connection.saveData));if(s){d.classList.add("is-skip")}else if(!q){sessionStorage.setItem("${KEY}","1")}}catch(e){}})();`;

export function LeafIntro() {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"closed" | "open" | "gone">("closed");

  useEffect(() => {
    const el = ref.current;
    if (!el || el.classList.contains("is-skip")) {
      setState("gone");
      return;
    }
    if (window.location.search.includes("hojas=pausa")) return; // solo para capturas de revisión
    let started = false;
    let t1 = 0;
    let t2 = 0;
    const start = () => {
      if (started) return;
      started = true;
      // un frame para que el navegador pinte la cortina cerrada antes de abrir
      t1 = window.setTimeout(() => {
        setState("open");
        t2 = window.setTimeout(() => setState("gone"), OPEN_MS);
      }, 60);
    };
    const hero = document.querySelector<HTMLImageElement>(".r4-hero-photo");
    if (hero && !hero.complete) {
      hero.addEventListener("load", start, { once: true });
      hero.addEventListener("error", start, { once: true });
    } else {
      start();
    }
    const fallback = window.setTimeout(start, 600);
    return () => {
      window.clearTimeout(fallback);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      hero?.removeEventListener("load", start);
      hero?.removeEventListener("error", start);
    };
  }, []);

  if (state === "gone") return null;

  return (
    <>
      <div
        ref={ref}
        className={`r4-leaves${state === "open" ? " is-open" : ""}`}
        aria-hidden="true"
        suppressHydrationWarning
      >
        <span className="r4-leaves-shade" />
        {LEAVES.map((leaf) => (
          <img
            key={leaf.name}
            className={`r4-leaf ${leaf.cls}`}
            src={`/photos/r4/hojas/${leaf.name}-640.webp`}
            srcSet={`/photos/r4/hojas/${leaf.name}-640.webp 640w, /photos/r4/hojas/${leaf.name}-1200.webp 1200w`}
            sizes="(min-width: 1024px) 64vw, 96vw"
            alt=""
            decoding="async"
            fetchPriority="high"
            draggable={false}
          />
        ))}
      </div>
      <script dangerouslySetInnerHTML={{ __html: SKIP_SCRIPT }} />
    </>
  );
}
