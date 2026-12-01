# Dirección visual v6 — Almanaque de Altura

Una sola dirección. No promediar las referencias. Copiar de cerca los dos conceptos y el tratamiento de paisaje ilustrado de Coffee By The Stream, recast a un grabado de cafetal de altura en Guatemala.

Conceptos a copiar (no son decoración; son la meta):

- `docs/design/refs-v6/concepto-v6-app-home.jpg` — home / escanear
- `docs/design/refs-v6/concepto-v6-landing-hero.jpg` — hero de la landing

El problema de las rondas 3–5 no es el flujo. Los componentes y la estructura pueden quedarse. El problema es el fondo y el aire de plantilla: curvas abstractas, tarjetas blancas redondas, círculo verde con ícono de cámara, nav Material. Se lee “app de IA”, no “finca de altura”. Nota de Emerson: 6/10, demasiado simple, muy IA.

## La dirección, en una frase

La app y la landing se ven como un almanaque de finca impreso en pergamino: un grabado (linóleo / xilografía) de un volcán, surcos de café en terraza y árboles de sombra, tipo sobre papel, botones como un sello de tinta. No un dashboard, no un café de especialidad de ciudad, no un degradado “startup”.

## Qué se copia de la referencia principal

Referencia de composición: Coffee By The Stream (The Leaf Bowl). El paisaje ilustrado *es* el fondo de la página, detrás del titular, no un adorno en un rinconcito ni un patrón de líneas. El resto de referencias (Forecast, Sabcomeed, La Isla, Karu, c&c Toolbox, La Amistad, Diesel Farm) solo informan detalles: cerezas como único acento saturado, íconos de objetos reales, sello/badge, contraste para el sol. No mezclar sus paletas (nada de magenta Karu, nada de mint acuarela, nada de collage IA de Diesel Farm).

## Paleta (hex)

Usar estos valores, no los verdes menta ni el burdeos actual como color de marca.

| Token | Hex | Uso |
|---|---|---|
| Pergamino | `#F3E6D0` | Fondo de app y landing |
| Crema | `#FBF4E8` | Tiras de ticket, campos |
| Tinta dosel | `#0F3D2E` | Titulares, botón primario, wordmark |
| Suelo volcánico | `#3B2418` | Trazo del grabado, texto secundario fuerte |
| Ceniza | `#6B5A4A` | Texto auxiliar, reglas finas |
| Cereza | `#B4232C` | Único acento saturado: cerezas del dibujo, “sana/actuar”, tab activo, alerta |
| Tinta óxido | `#C45A1A` | Sello pequeño, foco, “vigilar” |
| Tinta del grabado | `#4A3B2C` | Montaña, surcos, árboles (no negro puro) |

Semáforo, sobre papel, no pasteles de UI:

- Sana: texto cereza no. Texto dosel `#0F3D2E` sobre `#E6EFE4`, o la palabra “sana” en dosel.
- Vigilar: `#C45A1A` sobre `#F6E4C8`.
- Actuar hoy: `#B4232C` sobre `#F3D6D0`.

Texto sobre esos fondos: `#1C140F` o dosel, contraste ≥ 7:1. El botón primario es dosel con texto crema (no al revés).

## Tipos (ya están, no agregar fuentes)

Siguen Fraunces + Source Sans 3, autohosteadas con `next/font`, subset. El teléfono es de gama baja: no sumar una tercera familia.

- **Fraunces** 600/700 (y 600 italic si hace falta el wordmark): títulos de landing y, en la app, solo el wordmark “AgroAlerta” y el titular del hero si cabe. Un peso, un archivo corto.
- **Source Sans 3** 400/600: todo lo demás (cuerpo, botones, nav, tickets). Tamaño de app ≥ 18 px.
- “AI” va en Fraunces roman o en Source Sans, chico, al lado del wordmark. Nunca un logo de circuito.

Prohibido: Inter, Geist, Poppins, íconos emoji, icon fonts pesados. Los íconos son SVG de trazo (hoja, cámara, surco), 2 px, esquinas vivas, no “rounded material”.

## Fondo: el grabado de cafetal

Un solo SVG, liviano, reutilizado: `web/public/art/cafetal-altura.svg` (meta: < 40 KB). No incrustar los JPG de concepto en la app (pesan, se ven borrosos y matan el teléfono). El SVG debe *calcar* la composición de los conceptos:

1. Cielo = pergamino plano. Sin atardecer, sin degradado.
2. Un volcán cónico al centro-arriba (silueta de altura guatemalteca, genérica; no copiar un escudo ni una foto).
3. Lomas con **surcos de café en terraza** que siguen la curva del cerro (líneas paralelas de cafetos, no “blobs” ni las curvas suaves actuales).
4. Árboles de sombra tipo Inga: copa densa, tronco corto, repartidos en las terrazas.
5. En las esquinas bajas, un ramal de cafeto con hojas y **cerezas rojas**: es el único color saturado del dibujo.
6. Un camino de tierra puede partir las terrazas en el hero de landing, como en el concepto.

Aplicación:

- **Landing:** el grabado ocupa el hero a la derecha y por detrás del titular, a sangre, como en `concepto-v6-landing-hero.jpg`.
- **App (home / bienvenida):** el grabado llena el tercio superior y el centro, y el bloque de acción (sello + ticket) se sienta encima, abajo, como en `concepto-v6-app-home.jpg`. En el visor de cámara el grabado desaparece (gana la foto). En resultado e historial el grabado se apaga o queda solo una franja superior de 20–30% de opacidad, para no competir con la foto.
- Grano de papel: un tile de 128 px (PNG o `feTurbulence` en SVG), opacity 0.08–0.12, `mix-blend-mode: multiply`. Un archivo < 15 KB. Sin esto, el pergamino se ve como un beige de plantilla.

Colores del SVG vía `currentColor` / CSS variables, para no hornear hex en mil paths.

## Componentes (se quedan el flujo; cambia la piel)

La estructura de `specs.md` sigue: un botón enorme, tres toques hasta la guía, barra Escanear · Mi café · Historial, semáforo, “Qué hacer hoy”, datos inventados (Finca Los Pinos, Chimaltenango). Nunca datos reales de Legumex. Sin caras.

| Pieza | Regla v6 |
|---|---|
| Botón primario | Rectángulo de tinta dosel, texto crema, radio máximo 4 px, alto ≥ 48 px, borde interior claro como un sello. En la home, el texto es “Escaneá una hoja” y el botón es ancho, con marco doble como en el concepto. No un círculo. |
| Botón secundario | Solo trazo dosel 2 px, fondo transparente, mismo radio. |
| Ticket / última revisión | Tira de crema con filete `#6B5A4A`, como un vale de almanaque. Ícono de hoja dibujado a la izquierda, no un emoji. Un sello chico de óxido a la derecha es opcional. |
| Tarjetas | Si hacen falta (Mi café, elección parcela), son papel crema con filete, radio ≤ 8 px, sin sombra suave. No las cápsulas blancas de radio 20. |
| Nav inferior | Tipográfica, como un pie de cuaderno. Activo: palabra en dosel + subrayado cereza (trazo irregular corto). Sin píldora rellena, sin íconos Material. |
| Campos / chips | Filete, no fill gris. |
| Foco | Anillo 3 px `#C45A1A`. |
| Resultado | La foto es protagonista. El semáforo es una etiqueta de papel, no una pastilla glass. |

## Qué quitar porque se ve IA / plantilla

- Las “curvas de finca” actuales (líneas abstractas onduladas de fondo). Sustituirlas por el grabado concreto.
- El botón circular verde con ícono de cámara en el home.
- Tarjetas blancas de radio 20 con sombra suave.
- Nav con íconos genéricos y tab activo en pastilla.
- Degradados, mesh, blobs, glassmorphism, brillos, neón, circuitos, cerebros de “IA”.
- Íconos emoji o librerías tipo Lucide/Heroicons como look de producto. Un SVG propio de hoja/cámara basta.
- Verde menta, sage startup, burdeos como color primario de botón (el burdeos actual pelea con la cereza; el primario pasa a dosel).
- Fotos de stock de finca o de hojas ajenas en la landing. En la landing el arte es el grabado. Las fotos de hoja viven en la app, en el visor, y en ejemplos claramente marcados como ejemplo.
- Motion decorativo en la app (R8 se mantiene). La landing puede tener un leve *parallax* del grabado, apagado con `prefers-reduced-motion` y `save-data`.

## Datos y tono

Copy ya definido en `specs.md` y `marca.md`. Voseo de Guatemala. “Escaneá una hoja”, “Cuidá el café”. Ejemplo inventado: Finca Los Pinos, Chimaltenango. No usar Legumex ni nombres reales de fincas socias. No poner caras en ilustraciones ni en el hero.

## Orden de implementación (para el agente)

1. Dibujar `cafetal-altura.svg` calcando los conceptos (volcán, terrazas, sombra, ramal con cerezas).
2. Poner el grano de papel y la paleta nueva en tokens.
3. Home de la app: wordmark Fraunces, grabado de fondo, sello “Escaneá una hoja”, ticket de última revisión, nav tipográfica. Quitar el círculo y las tarjetas suaves.
4. Hero de la landing: titular “Mirá la hoja. Cuidá el café.” a la izquierda, grabado a la derecha y por detrás, CTA sello “Probar AgroAlerta AI”.
5. Recorrer el resto de pantallas solo para quitar radio 20, sombras y el fondo de curvas. No rediseñar el flujo.

Listo cuando un pantallazo de `/` y de `/app` se puede poner al lado de los dos JPG de concepto y se reconoce el mismo cartel, no una app beige con líneas.

## Referencias (fuente de cada preview)

Previews en `docs/design/refs-v6/`. Todas abrieron como imagen. Se omitió Kokako Organic (Land-book: archivo de 2–5 KB, ilegible) y una captura del case de Diesel Farm que devolvió HTML.

| Archivo | Fuente |
|---|---|
| `01-coffee-climate-toolbox-*.jpg` | [Coffee & Climate Toolbox — Melting Experience](https://meltingexperience.com/en/coffeeclimate-toolbox) (Red Dot / iF 2025). UI para caficultores, íconos de objetos reales, contraste al sol. |
| `02-karu-caffe-*.jpg` | [Karu Caffé — Joana Costa](https://ajoana.pt/en/portfolio/karu-caffe-brand-identity-website/). Sistema de sellos ilustrados sobre crema. Copiar el *método* del sello, no la paleta magenta/naranja ni la iconografía andina. |
| `03-coffee-by-the-stream-*.jpg` | [Coffee By The Stream — The Leaf Bowl](https://theleafbowl.com/coffee-by-the-stream/). **Referencia de composición:** el paisaje ilustrado es el fondo. No copiar la acuarela menta ni los pinos. |
| `04-sabcomeed-*.jpg` | [Sabcomeed — Concept Studio](https://conceptstudio.com/portfolio/sabcomeed/) ([Awwwards](https://www.awwwards.com/sites/sabcomeed)). Ilustración de oficio cafetero a escala editorial. |
| `05-diesel-farm-hero.jpg` | [Diesel Farm](https://dieselfarm.com/en/) ([Awwwards](https://www.awwwards.com/sites/diesel-farm)). Peso tipográfico y verde profundo. No copiar el collage con IA. |
| `06-forecast-coffee-*.jpg` | [Forecast Coffee Co. — Brittany Schade](https://www.brittanyschade.com/work/forecast-coffee). Dibujos botánicos de suelo, sombra y biodiversidad: el nivel de detalle que debe tener el ramal de café. |
| `07-la-amistad-seal.jpg` | [La Amistad Coffee Farm — Alejandro Arturo](https://alejandroarturo.work/la-amistad-coffee-farm). Sello de finca centroamericana, trazo suelto. (La página carga el resto de láminas en diferido; esta es la preview que se pudo guardar.) |
| `08-la-isla-*.jpg` | [La Isla Specialty Coffee Farm — Design Etiquette](https://www.designetiquette.com/portfolio/la-isla/). Badges de montaña y sol, tipografía de café de origen. |
| `concepto-v6-app-home.jpg` | Concepto de dirección v6 (home de la app). |
| `concepto-v6-landing-hero.jpg` | Concepto de dirección v6 (hero de la landing). |
