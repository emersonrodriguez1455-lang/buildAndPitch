import Link from "next/link";
import { CoffeeButton } from "./CoffeeButton";
import { APK_MIN_ANDROID, APK_SIZE_LABEL, APK_URL, APK_VERSION_LABEL } from "../../../lib/apk";

const STEPS = [
  { t: "Tocá Descargar APK", d: "El archivo se guarda en Descargas." },
  { t: "Abrí el archivo", d: "Si Android pregunta, permití instalar desde Chrome o Archivos. Es normal en apps fuera de la Play Store." },
  { t: "Listo, sin señal", d: "Abrí AgroAlerta y escaneá una hoja. El modelo ya viene adentro." },
];

export function ApkDownload() {
  return (
    <section id="descargar" className="r4-section r4-apk" aria-labelledby="r4-apk-title">
      <div className="r4-wrap r4-apk-grid">
        <div className="r4-apk-copy">
          <p className="r4-eyebrow">10 · DESCARGAR</p>
          <h2 id="r4-apk-title" className="r4-h2">Bajá la app a tu teléfono.</h2>
          <p className="r4-lead">Gratis, sin cuentas y sin anuncios. Una vez instalada, revisa las hojas sin señal en el cafetal.</p>
          <div className="r4-apk-card">
            <div className="r4-apk-id">
              <img src="/brand/icon-192.png" width={56} height={56} alt="" loading="lazy" decoding="async" />
              <div>
                <strong>AgroAlerta AI para Android</strong>
                <small>{[APK_VERSION_LABEL, APK_SIZE_LABEL, APK_MIN_ANDROID].join(" · ")}</small>
              </div>
            </div>
            <CoffeeButton href={APK_URL}>Descargar APK</CoffeeButton>
            <Link href="/app" className="r4-apk-alt">Probar primero en el navegador</Link>
          </div>
        </div>
        <div>
          <ol className="r4-apk-steps">
            {STEPS.map((s, i) => (
              <li key={s.t}>
                <span className="r4-apk-n" aria-hidden="true">{i + 1}</span>
                <span><strong>{s.t}</strong><small>{s.d}</small></span>
              </li>
            ))}
          </ol>
          <p className="r4-apk-note">Solo Android por ahora. En iPhone podés usar la versión web.</p>
        </div>
      </div>
    </section>
  );
}
