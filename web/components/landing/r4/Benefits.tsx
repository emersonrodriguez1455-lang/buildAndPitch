import { CalendarClock, ListChecks, MapPinned, ShieldCheck, WifiOff } from "lucide-react";

const CELLS = [
  {
    cls: "r4-bento-2",
    Icon: WifiOff,
    title: "Funciona sin señal",
    text: "El análisis corre en tu teléfono.",
  },
  {
    cls: "r4-bento-3",
    Icon: ListChecks,
    title: "Consejos para hoy",
    text: "Qué hacer, en pasos cortos.",
  },
  {
    cls: "r4-bento-4",
    Icon: MapPinned,
    title: "Por finca y parcela",
    text: "Cada foto queda en su parcela, con historial.",
  },
  {
    cls: "r4-bento-5",
    Icon: CalendarClock,
    title: "Te recuerda volver",
    text: "Fecha para revisar de nuevo.",
  },
  {
    cls: "r4-bento-6",
    Icon: ShieldCheck,
    title: "Tus fotos son tuyas",
    text: "Se guardan en tu teléfono.",
  },
];

export function Benefits() {
  return (
    <section className="r4-section" aria-labelledby="r4-benefits-title">
      <div className="r4-wrap">
        <div className="r4-head">
          <p className="r4-eyebrow">05 · BENEFICIOS</p>
          <h2 id="r4-benefits-title" className="r4-h2">
            Hecha para el cafetal, no para la oficina.
          </h2>
        </div>
        <div className="r4-bento">
          <article className="r4-bento-cell r4-bento-photo">
            <img
              src="/photos/r4/hero-roya-kiambu-1280.webp"
              srcSet="/photos/r4/hero-roya-kiambu-768.webp 768w, /photos/r4/hero-roya-kiambu-1280.webp 1280w"
              sizes="(min-width: 1024px) 820px, 100vw"
              alt="Hojas de café con una hoja con roya visible"
              width={1280}
              height={853}
              loading="lazy"
              decoding="async"
            />
            <span className="r4-bento-veil" aria-hidden="true" />
            <h3>Detecta 6 problemas comunes</h3>
            <p>Roya, ojo pardo, phoma, manchas de la cereza, minador y ácaro rojo.</p>
          </article>
          {CELLS.map(({ cls, Icon, title, text }) => (
            <article key={title} className={`r4-bento-cell ${cls}`}>
              <span className="r4-bento-icon">
                <Icon size={24} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
