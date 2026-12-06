import { Camera, Home, Settings, Sprout } from "lucide-react";

const ITEMS = [
  { id: "inicio", label: "Inicio", Icon: Home },
  { id: "cosechas", label: "Mis cosechas", Icon: Sprout },
  { id: "ajustes", label: "Ajustes", Icon: Settings },
] as const;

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
        {ITEMS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            className={active === id ? "aa4-nav-item is-on" : "aa4-nav-item"}
            aria-current={active === id ? "page" : undefined}
            onClick={() => onNav(id)}
          >
            <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </nav>
      <button type="button" className="aa4-nav-scan" onClick={onScan}>
        <Camera size={24} strokeWidth={1.75} aria-hidden="true" />
        <span className="aa4-sr-only">Escanear una hoja</span>
      </button>
    </div>
  );
}
