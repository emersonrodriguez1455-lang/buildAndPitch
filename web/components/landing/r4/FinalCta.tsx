import Link from "next/link";
import { CoffeeButton } from "./CoffeeButton";

export function FinalCta() {
  return (
    <section className="r4-final" aria-labelledby="r4-final-title">
      <img
        className="r4-final-photo"
        src="/photos/r2/solola-ocaso-1920.webp"
        srcSet="/photos/r2/solola-ocaso-960.webp 960w, /photos/r2/solola-ocaso-1920.webp 1920w"
        sizes="100vw"
        alt="Los volcanes de Sololá al caer la luz"
        width={1920}
        height={1280}
        loading="lazy"
        decoding="async"
      />
      <div className="r4-final-veil" aria-hidden="true" />
      <div className="r4-wrap r4-final-in">
        <h2 id="r4-final-title">Revisá tu cafetal hoy.</h2>
        <p className="r4-final-lead">Una hoja, de cerca, con luz. Funciona sin señal.</p>
        <CoffeeButton href="/app" onPhoto>
          Abrir AgroAlerta
        </CoffeeButton>
      </div>
      <footer className="r4-footer">
        <div className="r4-wrap r4-footer-in">
          <p>
            Fotos: Daniel Case, CC BY-SA 4.0 (roya en Kiambu). Cafetal al sol en Costa Rica, Pigment-Ink, CC
            BY-SA 4.0. Volcanes de Sololá, Diego Girón, Pexels. Ladera de Orosí, Dirk van der Made, CC BY-SA
            3.0. Cosecha, 1500m Coffee, Pexels. Roya, Smartse, CC BY-SA 3.0. Ojo pardo, Ernani Zimmermann, CC
            BY-SA 4.0. Phoma, Victor M. Vicente Selvas, CC BY-SA 4.0. Manchas, Scot Nelson, CC0. Minador, B.
            Phalan, CC BY 4.0. Ácaro, Tracy Wootten, CC BY 3.0 US (sobre acebo, no café). Hojas sanas,
            Truehmer, CC BY-SA 4.0.
          </p>
          <p>Modelo ConvNeXt de IXR, licencia CC-BY-4.0. Las cifras se citan con su fuente y su link.</p>
          <nav aria-label="Enlaces del pie">
            <a
              href="https://github.com/emersonrodriguez1455-lang/buildAndPitch/blob/landing-nv/docs/design/CREDITOS.md"
              target="_blank"
              rel="noopener noreferrer"
            >
              Créditos de fotos
            </a>
            <Link href="/terminos">Términos y privacidad</Link>
            <a
              href="https://github.com/emersonrodriguez1455-lang/buildAndPitch"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </nav>
          <p>AgroAlerta AI · Guatemala · Proyecto en desarrollo.</p>
        </div>
      </footer>
    </section>
  );
}
