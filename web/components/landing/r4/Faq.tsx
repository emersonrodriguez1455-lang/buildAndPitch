import Link from "next/link";
import { Plus } from "lucide-react";

export function Faq() {
  return (
    <section id="preguntas" className="r4-section" aria-labelledby="r4-faq-title">
      <div className="r4-wrap">
        <div className="r4-head">
          <p className="r4-eyebrow">10 · PREGUNTAS</p>
          <h2 id="r4-faq-title" className="r4-h2">
            Preguntas frecuentes.
          </h2>
        </div>
        <div className="r4-faq">
          <details>
            <summary>
              ¿Reemplaza al técnico?
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <p>
              No. Te ayuda a ver a tiempo y te dice qué hacer hoy. Si el caso es grave, te recomienda traer a
              un experto.
            </p>
          </details>
          <details>
            <summary>
              ¿Necesito internet?
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <p>No. La app revisa la foto dentro de tu teléfono, sin señal. Internet solo sirve para bajar la app y, si querés, un modelo mejorado opcional.</p>
          </details>
          <details>
            <summary>
              ¿Qué tan seguro es el resultado?
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <p>
              Siempre te mostramos el porcentaje de seguridad. En el campo los modelos fallan más que en
              pruebas; si dudás, sacá otra foto. Podés leer el{" "}
              <a href="/docs/model-report.md">informe del modelo</a>.
            </p>
          </details>
          <details>
            <summary>
              ¿Guardan mi ubicación?
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <p>
              Solo si vos lo permitís. La ubicación se guarda con cada foto, en tu teléfono, para que sepás en
              qué parte de la finca estaba la mancha. Podés quitar el permiso cuando querás. Más detalle en{" "}
              <Link href="/terminos">Términos y privacidad</Link>.
            </p>
          </details>
          <details>
            <summary>
              ¿Cuánto cuesta?
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <p>Es un proyecto en desarrollo y por ahora es gratis.</p>
          </details>
          <details>
            <summary>
              ¿Sirve para fincas con trabajadores?
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            </summary>
            <p>Viene pronto: tus empleados toman la foto y vos la mandás a revisar donde más importa.</p>
          </details>
        </div>
      </div>
    </section>
  );
}
