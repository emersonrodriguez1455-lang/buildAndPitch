import { Chip } from "./Chip";

const WORD = { ok: "SANA", watch: "VIGILAR", act: "ACTUAR", wait: "EN ESPERA" } as const;

export function Semaforo({ light }: { light: "ok" | "watch" | "act" | "wait" }) {
  return (
    <span className="aa4-semaforo">
      <span className="aa4-semaforo-dots" aria-hidden="true">
        <i className={light === "ok" ? "aa4-dot aa4-dot-ok is-on" : "aa4-dot aa4-dot-ok"} />
        <i className={light === "watch" || light === "wait" ? "aa4-dot aa4-dot-watch is-on" : "aa4-dot aa4-dot-watch"} />
        <i className={light === "act" ? "aa4-dot aa4-dot-act is-on" : "aa4-dot aa4-dot-act"} />
      </span>
      <Chip tone={light === "wait" ? "neutral" : light}>{WORD[light]}</Chip>
    </span>
  );
}
