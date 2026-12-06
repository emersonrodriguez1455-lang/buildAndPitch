import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, Fraunces } from "next/font/google";
import "../landing.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Términos y privacidad · AgroAlerta",
  description:
    "Qué datos guarda AgroAlerta, dónde quedan tus fotos y cómo funciona el permiso opcional de ubicación.",
};

export default function TerminosPage() {
  return (
    <main className={`r4 r4-legal ${fraunces.variable} ${archivo.variable}`}>
      <div className="r4-legal-in">
        <Link href="/" className="r4-legal-back">
          ← Volver a AgroAlerta
        </Link>
        <h1>Términos y privacidad</h1>
        <p>
          AgroAlerta es un proyecto en desarrollo, hecho en Guatemala. Esta página explica, en texto plano,
          qué guarda la app y qué no. Última revisión: 6 de diciembre de 2026.
        </p>

        <h2>Qué es AgroAlerta</h2>
        <p>
          Es una ayuda para mirar a tiempo: revisás una hoja de café con una foto y la app te dice qué puede
          tener y qué hacer hoy. No es un diagnóstico de laboratorio, no cura la roya, no receta químicos ni
          dosis y no reemplaza a un técnico. Si el caso es grave, la recomendación es traer a un experto.
        </p>

        <h2>Tus fotos y tus registros</h2>
        <p>
          Las fotos, las parcelas y el historial se guardan en el almacenamiento local de tu navegador, en tu
          teléfono. No hay cuentas de usuario y no subimos tus fotos a un servidor nuestro para guardarlas.
        </p>
        <p>
          Si borrás los datos del navegador o cambiás de teléfono, ese historial se pierde. Por eso Ajustes
          incluye una opción para exportar una copia y otra para borrar los datos.
        </p>

        <h2>Segunda opinión</h2>
        <p>
          Cuando hay conexión, la app puede pedir una segunda opinión al servidor. En ese caso la foto se envía
          para ser revisada por el modelo. Sin conexión, la foto queda en espera en tu teléfono y la app no
          inventa un resultado.
        </p>

        <h2>Ubicación</h2>
        <p>La ubicación es opcional y solo se guarda si vos lo permitís.</p>
        <ul>
          <li>
            <strong>Qué se guarda:</strong> las coordenadas y la precisión de cada foto, junto con la fecha en
            que se tomó.
          </li>
          <li>
            <strong>Para qué:</strong> para que sepás en qué parte de la finca estaba la mancha y un técnico
            pueda llegar directo.
          </li>
          <li>
            <strong>Dónde:</strong> solo en tu teléfono. Si usás la segunda opinión, la foto se envía al
            servidor sin la ubicación.
          </li>
          <li>
            <strong>Cómo quitarla:</strong> en Ajustes › Ubicación podés apagar el permiso. También podés
            borrar los datos de la app y quitar el permiso de ubicación desde el navegador.
          </li>
        </ul>
        <p>
          Antes de pedir el permiso del navegador, la app te muestra un aviso propio. Si elegís “Ahora no”, la
          foto se toma igual y se guarda sin ubicación. Funciona sin internet.
        </p>

        <h2>El modelo y sus límites</h2>
        <p>
          El modelo clasifica la hoja completa: da una etiqueta y un porcentaje de seguridad. No marca dónde
          está cada mancha. En el campo los modelos fallan más que en las pruebas controladas; si dudás, sacá
          otra foto con más luz y consultá con un técnico.
        </p>

        <h2>Costo</h2>
        <p>Es un proyecto en desarrollo y por ahora es gratis.</p>

        <h2>Créditos</h2>
        <p>
          El modelo ConvNeXt es de IXR y se distribuye con licencia CC-BY-4.0. Las fotos de la página tienen
          sus créditos en el pie y en el archivo de créditos del proyecto.
        </p>
      </div>
    </main>
  );
}
