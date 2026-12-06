const MEMORIA =
  "https://www.anacafe.org/uploads/file/b7e6d68ba1b84832a940745715e270f8/Memoria_de_labores_Anacafe_2025_web.pdf";
const USDA =
  "https://apps.fas.usda.gov/newgainapi/api/Report/DownloadReportByFileName?fileName=Coffee+Annual_Guatemala+City_Guatemala_GT2025-0007.pdf";

export function WhoFor() {
  return (
    <section className="r4-section" aria-labelledby="r4-who-title">
      <div className="r4-wrap">
        <div className="r4-head">
          <p className="r4-eyebrow">02 · A QUIÉN AYUDA</p>
          <h2 id="r4-who-title" className="r4-h2">
            Para quien no tiene un técnico cerca cuando aparece la mancha.
          </h2>
          <p className="r4-lead">
            En Guatemala hay más de 125 000 caficultores y el 97 % trabaja en fincas pequeñas. Anacafé tiene
            210 técnicos de campo: más o menos uno por cada 600 productores.
          </p>
          <p className="r4-note">
            Fuentes:{" "}
            <a className="r4-src" href={MEMORIA} target="_blank" rel="noopener noreferrer">
              Anacafé, Memoria de labores 2024-2025
            </a>{" "}
            y{" "}
            <a className="r4-src" href={USDA} target="_blank" rel="noopener noreferrer">
              USDA FAS 2025
            </a>
            . Lo de uno por cada 600 es cálculo propio a partir de esas cifras.
          </p>
        </div>
        <div className="r4-who-cards">
          <article className="r4-who-card">
            <img
              src="/photos/mano.webp"
              alt="Mano sosteniendo una hoja de café para revisarla"
              width={1200}
              height={750}
              loading="lazy"
              decoding="async"
            />
            <span className="r4-chip">DISPONIBLE</span>
            <h3>Pequeño productor</h3>
            <p>
              Tu parcela, tu teléfono. Revisás una hoja y sabés qué hacer hoy, sin pagar una visita cada vez.
            </p>
          </article>
          <article className="r4-who-card">
            <img
              src="/photos/r2/cafetal-ladera-1136.webp"
              srcSet="/photos/r2/cafetal-ladera-800.webp 800w, /photos/r2/cafetal-ladera-1136.webp 1136w"
              sizes="(min-width: 1024px) 600px, 100vw"
              alt="Ladera con hileras de café de una finca"
              width={1136}
              height={852}
              loading="lazy"
              decoding="async"
            />
            <span className="r4-chip">PRÓXIMAMENTE</span>
            <h3>Finca con trabajadores</h3>
            <p>
              <strong>Próximamente para fincas.</strong> Tus empleados toman la foto y vos la mandás a revisar
              donde más importa. Cada foto guarda dónde se tomó, para que el técnico llegue directo.
            </p>
          </article>
        </div>
        <p className="r4-who-note">
          Una herramienta con inteligencia artificial para prevenir, pensada para quien no tiene otra opción.
        </p>
      </div>
    </section>
  );
}
