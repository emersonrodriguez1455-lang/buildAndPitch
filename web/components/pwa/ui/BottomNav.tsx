import { AaIcon } from "../../brand/AaIcon";
import type { AaIconName } from "../../brand/icons";

const ITEMS = [
  { id: "inicio", label: "Inicio", icon: "hoja-sana" },
  { id: "cosechas", label: "Mis cosechas", icon: "cosechas" },
  { id: "ajustes", label: "Ajustes", icon: "ajustes" },
] as const satisfies readonly { id: "inicio" | "cosechas" | "ajustes"; label: string; icon: AaIconName }[];

/** Barra flotante (Open2): píldora monocroma con 3 destinos + una sola acción de color, Escanear. */
export function BottomNav({
  active,
  onNav,
  onScan,
}: {
  active: "inicio" | "cosechas" | "ajustes";
  onNav: (t: "inicio" | "cosechas" | "ajustes") => void;
  onScan: () => void;
}) {
  return (
    <div className="aa4-navbar">
      <nav className="aa4-nav" aria-label="Secciones">
        {ITEMS.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            className={active === id ? "aa4-nav-item is-on" : "aa4-nav-item"}
            aria-current={active === id ? "page" : undefined}
            onClick={() => onNav(id)}
          >
            <AaIcon name={icon} size={22} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <button type="button" className="aa4-nav-scan" onClick={onScan}>
        <AaIcon name="escanear" size={28} />
        <span className="aa4-sr-only">Escanear una hoja</span>
      </button>
    </div>
  );
}
