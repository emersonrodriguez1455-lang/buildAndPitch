import { CoffeeButton } from "./CoffeeButton";
import { APK_URL } from "../../../lib/apk";

export function Hero() {
  return (
    <section className="r4-hero" aria-labelledby="r4-hero-title">
      <div id="r4-sentinel" className="r4-sentinel" aria-hidden="true" />
      <img
        className="r4-hero-photo"
        src="/photos/r4/hero-roya-kiambu-1920.webp"
        srcSet="/photos/r4/hero-roya-kiambu-768.webp 768w, /photos/r4/hero-roya-kiambu-1280.webp 1280w, /photos/r4/hero-roya-kiambu-1920.webp 1920w"
        sizes="100vw"
        alt="Hojas de café a pleno día, una con manchas de roya bien visibles"
        width={1920}
        height={1280}
        fetchPriority="high"
        decoding="async"
      />
      <div className="r4-hero-veil" aria-hidden="true" />
      <div className="r4-hero-body">
        <p className="r4-eyebrow r4-eyebrow-light">ROYA · OJO PARDO · MINADOR Y MÁS</p>
        <h1 id="r4-hero-title">
          AgroAlerta te ayuda a ver la roya <em>a tiempo</em>.
        </h1>
        <p className="r4-hero-lead">
          Tomá una foto de la hoja. En segundos sabés qué tiene y qué hacer hoy, aunque no haya señal.
        </p>
        <div className="r4-hero-actions">
          <CoffeeButton href={APK_URL} onPhoto>
            Descargar la app gratis
          </CoffeeButton>
          <a href="/app" className="r4-btn-ghost">
            Probar en el navegador
          </a>
        </div>
      </div>
      <p className="r4-hero-credit">Foto: Daniel Case, CC BY-SA 4.0</p>
    </section>
  );
}
