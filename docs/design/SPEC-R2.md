# SPEC R2 — AgroAlerta (diseñador: este documento es la fuente de verdad)

Kimi traduce esto a código. **No inventes medidas, colores, copy ni estructura.** Si algo no está aquí, usá el valor más cercano de la escala y no agregues decoración.

Todo el copy en español, voseo guatemalteco. Datos de demo etiquetados como ejemplo. Nunca uses la palabra "junior". Ligero: solo `transform` y `opacity` (y `clip-path`/`mask` en transiciones de sección). `prefers-reduced-motion: reduce` apaga animaciones y deja todo visible. Sin WebGL, sin librerías de 3D, sin Lottie.

No uses las clases de la ronda 1 que chocan con `globals.css`: jamás `.hero-copy`, `.hero-split`, `.hero-photo`, `.photo-band`, `.lens-app` en la landing. La landing vive bajo `.r2`. La app bajo `.aa`.

---

## 1. Tokens

### Color (roles fijos)

| Token | Hex | Uso |
|---|---|---|
| `--ink` | `#1A140F` | texto sobre crema; fondo asado |
| `--roast` | `#3B2416` | fondo sección app / botones relleno |
| `--coffee` | `#6B3F24` | acento principal, relleno de botones, grano |
| `--leaf` | `#2F5D3A` | estado ok, icono hoja, punto de confianza |
| `--cream` | `#F7F3EC` | fondos claros, texto sobre foto |
| `--cream-2` | `#E7DFD0` | filetes, chips |
| `--earth` | `#8C5A2E` | hover secundario, números |
| `--sun` | `#E8B86D` | solo el sol en ilustraciones / un highlight, nunca fondos enteros |
| `--fog` | `rgba(26,20,15,.55)` | velo sobre fotos para texto |
| `--glass-solid` | `rgba(26,20,15,.82)` | fallback de vidrio |
| `--glass` | `rgba(26,20,15,.42)` | vidrio cuando hay backdrop-filter |
| `--danger` | `#8B2E2E` | semáforo urgente |
| `--warn` | `#8A5A16` | semáforo atención |
| `--ok` | `#2F5D3A` | semáforo sano |
| `--white` | `#FFFFFF` | título del hero |

Prohibido: neon, púrpura, degradados azul-morado, naranja de IA (`#FF5B2E`), el cereza `#C8102E` de la ronda 1, beige de panel a pantalla completa.

### Espaciado
Escala única: `4 8 12 16 24 32 48 64 96`. Nada de 18, 20, 28, 40, etc.
- Padding de página móvil: `16` laterales.
- Desktop: contenido `max-width: 1120px`, padding lateral `32`, gutters `24`.
- Separación entre bloques dentro de una sección: `24` o `32`.
- Padding vertical de sección (no hero): móvil `64`, desktop `96`.
- Target táctil mínimo: **44px** (alto y ancho). Primarios: **48px**.

### Tipo
Landing display: `Fraunces` (`next/font/google`, weights 400, 600, variable `--f-display`, `display: swap`).
Cuerpo: `Outfit` ya en `layout.tsx` como `--font-body`.
App: solo Outfit.

| Estilo | Móvil | Desktop | Line-height | Weight | Tracking |
|---|---|---|---|---|---|
| Hero h1 | 40px | 72px (`clamp(40px, 6.4vw, 72px)`) | 1.05 | 600 | -0.02em |
| Sección h2 | 32px | 48px (`clamp(32px, 4vw, 48px)`) | 1.1 | 600 | -0.02em |
| App h1 | 28px | 32px | 1.15 | 600 | -0.01em |
| Cifra grande | 56px | 80px (`clamp(56px, 8vw, 80px)`) | 0.95 | 600 | -0.03em |
| Cuerpo | 17px | 18px | 1.5 | 400 | 0 |
| Fuente / pie | 13px | 13px | 1.4 | 400 | 0.02em |
| Botón | 16px | 16px | 1 | 600 | 0 |
| Nav / label | 13px | 13px | 1 | 600 | 0.04em |

Un solo `h1` por página. Texto sobre foto: color `--cream` o `--white`, con velo `--fog` o sombra `0 1px 12px rgba(0,0,0,.45)` — contraste AA.

### Radios y sombras
- Radio de botón píldora: `999px`.
- Radio de tarjeta: `16px`.
- Radio de teléfono: `32px`.
- Radio de icono/grano: 50% / forma del SVG.
- Sombra suave (tarjetas sobre foto): `0 8px 32px rgba(0,0,0,.28)`.
- Nada de sombras de neón.

### Motion
- Duración corta: `180ms`. Media: `350ms`. Larga (cortina, zoom de sección): `700ms`.
- Easing: `cubic-bezier(.2,.7,.1,1)`.
- Hover de botón (relleno desde abajo): `350ms`.
- Cortina de hojas (landing → /app y una vez al cargar): **máximo 700ms**, se puede saltar, no se repite en la sesión (`sessionStorage.r2curtain = 1`).
- Cambio de pestaña en la app: hojas **máximo 400ms**.
- Hojas del hero: vaivén `transform: rotate` ±4deg y `translateY` 6px, `4.5s` infinite ease-in-out, solo 3 hojas CSS (SVG inline). Se pausan con reduced-motion.
- Transición entre secciones de la landing: `clip-path` inset o polygon, 700ms, al entrar en viewport (IntersectionObserver compartido). Sin scroll listeners pesados.

### Vidrio
Solo en: 1) barra de navegación del hero/landing cuando está sobre la foto, 2) la tarjeta flotante del hero, 3) las tarjetas de cifras sobre la foto de cosecha.
```css
.glass { background: var(--glass-solid); }
@supports ((-webkit-backdrop-filter: blur(12px)) or (backdrop-filter: blur(12px))) {
  .glass { background: var(--glass); backdrop-filter: blur(12px) saturate(1.15); }
}
```

### Botón con relleno de café
Clase `.btn-fill`. Fondo inicial: `--cream` (o blanco semitransparente en el hero: `rgba(247,243,236,.92)`), texto `--ink`.
`background-image: linear-gradient(var(--coffee), var(--coffee)); background-repeat: no-repeat; background-size: 100% 0%; background-position: bottom;`
`:hover, :focus-visible { background-size: 100% 100%; color: var(--cream); }`
Mínimo 48px de alto, padding `12px 24px`. En táctil, `:active` también llena.

El **único** botón especial en forma de grano es Escanear en la app (ver §3). No lo uses en la landing ni en Ajustes.

---

## 2. Landing (`app/page.tsx` + `app/landing.css`)

Root: `<main className="r2 {fraces.variable}">`. Importá `./landing.css`. Importá `Fraunces` aquí, no en el layout. JSON-LD igual de útil (SoftwareApplication, Organization, FAQPage). Metadata SEO: título "AgroAlerta te ayuda a detectar la roya antes de que te cueste la cosecha", keywords roya del café, broca, enfermedades del café Guatemala. Canonical `/`.

Componentes client: `components/landing/LeafCurtain.tsx`, `components/landing/HeroLeaves.tsx`, se puede reusar/adaptar `Reveal.tsx` (mismo IO compartido, clase `is-in`). `LeafCurtain` se monta en la landing y se dispara también al hacer clic en cualquier link a `/app` (previene navegación, anima 700ms, luego `router.push('/app')`; si reduced-motion o ya se mostró, navega ya). Botón "Saltar" esquina, 44px.

### 2.1 Header (sobre el hero, position sticky / absolute en el hero)
Alto 64px. Izquierda: Logo `size={32}` + word, color cream. Derecha: links "Cómo funciona" `#app-demo`, "Por qué" `#importa`, "Preguntas" `#preguntas` (ocultos <768px) y CTA `.btn-fill` "Abrir la app" → `/app`. Fondo transparente arriba; al hacer scroll (clase `.is-stuck` con IO o un sentinel) pasa a `.glass`.

### 2.2 Hero KEY VISUAL — 100svh (mínimo 100%)
Foto full-bleed:
```
/photos/r2/solola-1920.webp 1920w, /photos/r2/solola-960.webp 960w, /photos/r2/solola-640.webp 640w
```
`sizes="100vw"`, width 1920 height 1280, `fetchPriority="high"`, `loading="eager"`, `object-fit: cover; object-position: center 40%;` la foto cubre **toda** la pantalla incluyendo detrás del header. Alt: "Amanecer sobre los volcanes de Sololá, Guatemala".

Velo inferior: degradado lineal transparente → `rgba(26,20,15,.72)` en el 55–100% inferior, para el texto. El cielo y el sol quedan visibles arriba.

Contenido (columna izquierda, max 640px, padding 16/32, anclado al tercio inferior, visible entero en el primer viewport móvil — el h1 puede bajar a 36px si hace falta para que quepan título + 2 botones + tarjeta en 100svh de 390×844):

Eyebrow 13px, cream, 0.08em: `En el teléfono, también sin señal`

h1 blanco: `AgroAlerta te ayuda a detectar la roya antes de que te cueste la cosecha.`

Dos botones en fila (wrap en móvil, gap 12):
- Primario `.btn-fill` "Probar con una hoja" → `/app`
- Secundario, borde 1px cream, fondo transparente, texto cream, 48px: "Ver cómo funciona" → `#cerro`

Tarjeta flotante `.glass`, position absolute/bottom, centrada horizontal, bottom: 24px, radio 16, padding 12 16, min-height 44. Icono hoja SVG 20px + texto: `Riesgo de roya hoy: bajo` y en 13px `Ejemplo`. No inventes un dato real de clima.

`HeroLeaves`: 3 siluetas SVG de hoja de café, `position:absolute`, 48–72px, en los tercios inferiores laterales, `pointer-events:none`, animación de vaivén. `aria-hidden`.

### 2.3 Del cerro a la hoja (`#cerro`)
Título: `Del cerro a la hoja.`
Lead: `Bajá un poco. Del cafetal entero llegamos a la mancha que hay que mirar hoy.`

Escenario de dos capas, alto 100svh desktop / 80svh móvil, overflow hidden, radio 0 (a sangre). Al entrar en vista (Reveal):
1. Foto `/photos/r2/cafetal-ladera-1136.webp` (800w también), alt "Ladera con hileras de café en el valle de Orosí", object-fit cover, scale 1 → 1.12 (transform, 700ms) y luego `clip-path: inset(0)` se abre hacia la segunda capa.
2. Segunda capa: foto `/photos/r2/hoja-roya-1400.webp` (800w), alt "Hoja de café con manchas de roya, sostenida con la mano". Encima, 2 o 3 cajas de detección tipo Scale: borde 2px `--cream`, etiqueta mono/label 12px `--ink` sobre fondo `--cream`: `Roya · ejemplo` y `Envés`. Posición CSS absoluta (una al 28% 32% tamaño 30%×28%, otra al 58% 46% tamaño 22%×20%). Aparecen con delay 200ms (opacity). Pie: `Imagen de ejemplo. Las cajas son ilustrativas.`

### 2.4 Por qué importa (`#importa`)
Full-bleed, min-height 100svh. Foto `/photos/r2/cosecha-1920.webp` (960, 640), alt "Caficultor cortando cerezas de café en la ladera", object-fit cover, object-position center. Velo izquierdo o inferior `--fog` para el texto.

h2 cream: `Por eso hay que cuidarlo a tiempo.`

Tres cifras en una fila desktop / columna móvil, cada una en `.glass` radio 16, padding 24, gap 16:

1. **15%** — `menos café oro en la cosecha 2012-13, frente a la anterior.` Fuente (link, 13px): `Anacafé, El Cafetal n.º 37, 2013` → `https://www.anacafe.org/uploads/file/d875d9979c4a4f438c8c2a2b9835911a/El-Cafetal-12.pdf`
2. **70%** — `del parque cafetalero tenía roya en ese ciclo.` Fuente: `Anacafé, citada en La Hora, 19 oct 2013` → `https://hemeroteca.lahora.gt/cierra-con-exito-ano-cafetero-pese-a-impacto-de-roya-y-precios/`
3. **+500 000** — `empleos al año, y 125 000 familias productoras.` Fuente: `Anacafé, cierre de cosecha 2023-24` → `https://www.anacafe.org/cierre-cosecha-2023-2024/`

No inventes otras cifras. No redondees distinto.

### 2.5 La app (`#app-demo`)
Fondo `--roast`, color cream, padding sección. h2: `Escaneá. Mirá. Actuá.`
Lead: `Tres pasos, en el teléfono. Sin cuenta.`

Tres bloques al estilo Fable, desktop en fila, móvil en columna, gap 24. Cada uno: un "teléfono" (ancho 260px, alto 520px, radio 32, borde 10px `#1A140F`, overflow hidden, fondo cream) y un pie 13px debajo.

1. **Escanear** — pantalla clara, en el centro el botón-grano (preview estático, no es la app real) y el texto "Escanear una hoja".
2. **Resultado** — foto `/photos/r2/hoja-roya-800.webp` arriba, debajo semáforo verde/ámbar/rojo (el ámbar activo) y "Parece roya · Revisá el envés." Pie: `Ejemplo ilustrativo.`
3. **Mis cosechas** — 3 barras CSS simples (ancho 40/70/25%, color `--coffee`) y labels "Roya", "Sanas", "Otras". Título "Este mes". Pie: `Datos de ejemplo.`

Debajo, CTA `.btn-fill` "Abrir la app".

### 2.6 Cierre (`#cierre`)
No repitas el hero. Foto `/photos/r2/solola-ocaso-1920.webp` (960w), alt "Los volcanes de Sololá al caer la luz", object-fit cover, object-position center 55%, min-height 80svh. Velo más oscuro. h2 cream: `Llevá AgroAlerta a la parcela.` Un solo `.btn-fill` "Abrir la app". Nada de la tarjeta de riesgo aquí.

### 2.7 Equipo, preguntas, pie
Fondo `--ink`, color cream, padding 64/96, max 720px.

Equipo: `De un hackathon en la UVG.` Texto: `Hackathon Build and Pitch 2026, Universidad del Valle de Guatemala. Equipo: Emerson Sontay y HoE18adk. Se construyó con ayuda de herramientas de IA.`

Preguntas (`#preguntas`): `<details>` con filetes cream-2. Mismas 6 preguntas honestas de la ronda 1 (sin internet, no es laboratorio, fotos en el teléfono, no detecta broca en el grano, modelo ConvNeXt CC-BY-4.0 IXR, no publicamos precios).

Pie 13px: créditos de fotos (ver CREDITOS.md, resumidos), modelo IXR CC-BY-4.0, links a `/guias/*` desde `GUIAS`. `AgroAlerta AI · Guatemala · sin precios en esta página.`

---

## 3. App (`/app`) — `.aa`

Archivo de estilos nuevo: `app/app.css`, importado en `app/app/layout.tsx`. Envolvé el root de `AgroApp` con `className="aa"` (podés quitar `lens-app`). Sobrescribí con `.aa ...` lo que haga falta de `globals.css`. **No rompas** el flujo de cámara, el modelo, Dexie, respaldo, ni `startScan` / `onPhoto` / `saveScan` / `loadDemo`.

Fondo `--cream` (`#F7F3EC`), texto `--ink`. Mobile first, una columna, max-width 430px centrado en desktop (no el layout de 2 columnas actual). Padding 16.

### Navegación
Barra inferior fija, forma de **píldora**, `.glass` no hace falta (fondo `--ink` sólido, texto cream), left/right 16, bottom 16, height 64, radio 999, 3 botones iguales de mínimo 44px:

1. Escanear → `setTab("scan")`
2. Mis cosechas → `setTab("cafe")` (esta pantalla junta café + historial + conteos; ver abajo)
3. Ajustes → `setTab("settings")`

Estado activo: el ítem se llena de `--coffee` (texto cream) con transición 180ms. Iconos simples SVG 20px (grano, barras, engrane) + label 11–13px. Ocultá la nav en `guide` (cámara), `place` y mientras `reviewing`.

Quitá el header actual con "Ajustes" duplicado. Arriba, solo el Logo 28 + word, color ink, padding 12 16.

### Apertura
**Siempre abre en `scan`**, aunque `onboarded !== "1"`. No mandes a `ask` al iniciar.
Los flujos `ask` / `named` / `mode` se quedan, pero se abren solo si la persona toca "Registrá tu lote" (link en Escanear si no hay fincas, y botón en Mis cosechas y Ajustes). Después de registrar, `onboarded=1` y volvés a `scan`.
El aviso de bajar el modelo sigue siendo una tarjeta, no un bloqueo. Cambiar el modelo solo vive en Ajustes (pantalla `model` existente).

### Escanear (pantalla principal)
- Título: `Escanear`
- Sub: `Una hoja, de cerca, con luz.`
- El CTA principal es el **botón-grano** `.bean-btn`: un botón 96×96 (mínimo 48, este es el único grande), forma de grano SVG (óvalo rotado −20deg con hendidura), relleno inicial `--cream-2` y borde `--coffee`. Al `:active` / clase `.is-on` se llena de `--coffee` de abajo hacia arriba (mismo truco de `background-size`) en 350ms. Label visible debajo, no dentro: `Escanear`. `onClick` → `startScan()` como ahora.
- Debajo, link 44px de alto: `Subir de la galería` (input file igual que ahora).
- Si no hay fincas: texto 15px + link "Registrá tu lote (opcional)".
- Tarjeta "Última hoja" si hay `latest`, con semáforo de 8px y el label. Nada de la tarjeta "Roya cerca de Chimaltenango" a menos que siga marcada como "Aviso de ejemplo" y esté al final, pequeña.

### Carga (cuando `reviewing`)
Tres fases visuales, una a la vez, ligadas a `stepTick` ya existente (0, 1, 2):
1. `Subiendo la foto` — la miniatura de la foto con un borde que se completa (stroke-dashoffset CSS).
2. `Buscando manchas` — la misma foto con una línea de escaneo (`transform: translateY`) que baja y sube, 1.2s linear. Texto: "Buscando manchas en el envés."
3. `Preparando consejos` — icono de regadera o check, texto "Preparando lo que podés hacer hoy."
No pongas "fase 1, fase 2". Que se sienta continuo. Reduced-motion: solo el texto cambia, sin sweep.

### Resultado
Foto de la hoja. Semáforo de 3 puntos (ok / watch / act) con el activo más grande (16px vs 8px). Título = `active.label`. "Qué hacer hoy": máximo 3 pasos, cada uno con un icono SVG simple 32px del mismo trazo (regadera, tijeras de poda, gota/frasco de fungicida) + el texto de `active.today`. Poco texto. Botones: "Escanear otra" (primario `.btn-fill`) y "Guardar en mi finca" (secundario, lleva a `cafe` o `place` según la lógica actual). "Creo que está mal" y "Escuchar" se quedan como links. "No reemplaza al técnico." en 13px.

Si `light === "wait"`: mantené el mensaje de espera con señal, sin inventar un diagnóstico.

### Mis cosechas (`tab === "cafe"`)
Uní en esta pantalla lo que hoy está en `cafe`, `more` y `history`:
- Título `Mis cosechas`
- Botón "Registrá tu lote" si hace falta
- Tarjetas de finca (las `cards` actuales) con lenguaje llano: "Se ve bien" / "Hay que vigilar" / "Hay que actuar"
- Bloque "Este mes" con los conteos `byLabel` en barras CSS (como en la landing, datos reales del usuario; si están vacíos, "Todavía no hay hojas. Escaneá la primera.")
- Lista del historial (`shownHistory`) con filtro de finca. Tap abre el resultado.
Podés dejar el tab `history` redirigiendo a `cafe`, o mostrar todo aquí y no usar el botón de historial en la nav.

### Ajustes
Se queda la funcionalidad: voz, modelo completo/ligero, ejemplo, respaldo, fincas. Visual blanco/crema, tarjetas radio 16, botones `.btn-fill` solo para "Sacar respaldo". El cambio de modelo no usa el botón-grano.

### Transición de pestaña
Al cambiar de Escanear / Mis cosechas / Ajustes, una máscara de 1–2 hojas (SVG, opacity + translateY) dura ≤400ms. Reduced-motion: corte seco.

---

## 4. Icono
Ya está hecho. No lo regeneres. Usá `/brand/logo.svg`, `/brand/icon-192.png`, `/brand/icon-512.png`, `/brand/icon-maskable-512.png`, `/brand/favicon-32.png`. El componente `components/brand/Logo.tsx` ya está actualizado.

---

## 5. Archivos a escribir o tocar

- `app/page.tsx` (reescribir landing)
- `app/landing.css` (reescribir, todo bajo `.r2`)
- `components/landing/LeafCurtain.tsx` (nuevo)
- `components/landing/HeroLeaves.tsx` (nuevo)
- `components/landing/Reveal.tsx` (ajustar si hace falta, raíz `.r2` en vez de `.hb`)
- `app/app.css` (nuevo, todo bajo `.aa`)
- `app/app/layout.tsx` (importar `app.css`)
- `components/pwa/AgroApp.tsx` (piel y flujo de apertura; no reescribir la lógica de modelo/DB)

`globals.css` se queda para no romper restos, pero la landing y la app no dependen de él.

TypeScript estricto, sin `any`. Compila con `next build`. Imágenes con width/height y alt en español.
