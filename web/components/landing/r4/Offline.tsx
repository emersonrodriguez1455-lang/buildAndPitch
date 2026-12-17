import { ListChecks, Plane as RefreshCw, Smartphone } from "lucide-react";
import { MaskReveal } from "./MaskReveal";

export function Offline() {
  return (
    <section className="r4-section" aria-labelledby="r4-offline-title">
      <div className="r4-wrap r4-offline-grid">
        <MaskReveal>
          <img
            src="/photos/r3/ladera-dia-1920.webp"
            srcSet="/photos/r3/ladera-dia-640.webp 640w, /photos/r3/ladera-dia-960.webp 960w, /photos/r3/ladera-dia-1920.webp 1920w"
            sizes="(min-width: 1024px) 600px, 100vw"
            alt="Hileras de café en la ladera, de día"
            width={1920}
            height={1440}
            loading="lazy"
            decoding="async"
          />
        </MaskReveal>
        <div className="r4-offline-copy">
          <p className="r4-eyebrow">09 · SIN SEÑAL</p>
          <h2 id="r4-offline-title" className="r4-h2">
            Funciona sin señal.
          </h2>
          <p className="r4-lead">
            En el cafetal casi nunca hay internet. La app revisa la foto dentro de tu teléfono y guarda todo
            ahí mismo. No necesita internet para nada de eso.
          </p>
          <ul className="r4-offline-points">
            <li>
              <span className="r4-offline-ico">
                <Smartphone size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>Las fotos y los resultados se quedan en tu teléfono.</span>
            </li>
            <li>
              <span className="r4-offline-ico">
                <ListChecks size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>Sin señal, igual ves los consejos de hoy.</span>
            </li>
            <li>
              <span className="r4-offline-ico">
                <RefreshCw size={20} strokeWidth={1.75} aria-hidden="true" />
              </span>
              <span>El modelo viene dentro de la app: el resultado sale aunque estés en modo avión.</span>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
