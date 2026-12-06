# SPEC R4 · AgroAlerta (landing + app) — fuente de verdad

**Quién implementa:** cada bloque lleva una marca.
- **[KIMI]** → Kimi (NVIDIA, `agroalerta-nv-tools/nv.py`) lo traduce a código **tal cual**. No decide diseño: si una medida no está aquí, usa la más cercana de `refs-componentes/tokens.md`. Objetivo: base ~7/10.
- **[PULIDO MANUAL]** → Kimi deja solo el componente con sus props y un estado estático correcto; después se implementa y pule a mano en el box con loop de puntaje hasta 9/10. Cursor solo si algo se traba.

**Fuentes de esta spec:** tokens → `refs-componentes/tokens.md`; componentes → `refs-componentes/NN-*/` (código real + README); datos → `docs/design/INVESTIGACION-R4.md`; fotos → `web/public/photos/r4/` (créditos en `docs/design/CREDITOS.md`).

## 0. Reglas globales [KIMI]
1. Español, voseo guatemalteco, frases cortas (≤ 14 palabras), sin "junior", sin inglés en la UI.
2. **Regla de color** (tokens.md §0): UI casi monocroma; café/cereza/verde SOLO en: Escanear, Ver resultado/consejos, acciones de Mis cosechas, alerta grave, CTA de landing. Nunca en menús, nav, listas, etiquetas, encabezados, íconos. Máx. 2 elementos de color por pantalla de app. Rojo en la landing solo dentro de fotos.
3. **El modelo clasifica, no localiza.** Prohibido dibujar cajas, puntos o "manchas marcadas" sobre la foto. Se muestra: animación de escaneo → etiqueta + semáforo + % de confianza.
4. Fotos reales siempre (nada de ilustraciones generadas, nada de vectores de hojas). Datos de demo: inventados y rotulados "EJEMPLO".
5. Liviano: 0 dependencias nuevas de JS (no `motion`, `recharts`, `radix`, `gsap`, `lottie`). Solo React + CSS + `lucide-react`. Animar solo `transform`, `opacity`, `clip-path`, `mask`. Todo con `@media (prefers-reduced-motion: no-preference)`; con `reduce` todo visible y estático.
6. Imágenes: `next/image` o `<img loading="lazy" decoding="async">` con `srcset` de las variantes WebP existentes; hero con `fetchpriority="high"`.
7. Tamaños táctiles ≥ 44 px (botón primario 52, obturador 76, filas 64).
8. Fuentes: `Archivo` (app + cuerpo landing) y `Fraunces` (titulares landing), vía `next/font/google`, `display:"swap"`.
9. Las cifras SIEMPRE llevan su fuente visible (texto `--type-note`, `--ink-subtle` o blanco 70 % sobre foto) con link.
10. Prefijos CSS: landing bajo `.r4`, app bajo `.aa4`. Tokens como variables CSS en `web/app/r4-tokens.css` (copiar los bloques de tokens.md §1–7 literal) importado por `landing.css` y `app.css`.

## 1. Estructura de archivos

```
web/app/r4-tokens.css                 [KIMI] tokens literales de tokens.md
web/app/page.tsx                      [KIMI] landing: compone las secciones en este orden
web/app/landing.css                   [KIMI] estilos .r4 (reemplaza las reglas .r2/.r3 que ya no se usen)
web/components/landing/r4/
  LeafIntro.tsx                       [PULIDO MANUAL] entrada de hojas (§L1)
  Hero.tsx                            [KIMI]
  Problem.tsx                         [KIMI] §L2
  WhoFor.tsx                          [KIMI] §L3 (incluye tarjeta "Próximamente para fincas")
  WhatItDoes.tsx                      [KIMI] §L4
  HowItWorks.tsx                      [KIMI] §L5 (stepper vertical + foto sticky)
  Benefits.tsx                        [KIMI] §L6 bento
  Diseases.tsx                        [KIMI] §L7
  AppDemo.tsx                         [KIMI] §L8 (teléfono con 3 pantallas estáticas)
  Stats.tsx                           [KIMI] §L9 (glass + barras/área; animación base)
  Offline.tsx, Faq.tsx, FinalCta.tsx  [KIMI] §L10–L12
  CoffeeButton.tsx                    [KIMI] base / [PULIDO MANUAL] ola (§C1)
  MaskReveal.tsx                      [KIMI] wrapper de transición de imagen (§C2)
  useInView.ts                        [KIMI] IntersectionObserver una vez
web/components/pwa/                   (app)
  AgroApp.tsx                         [KIMI] reescribir layout/estilo de cada `tab` según §A; NO tocar lógica de datos (Dexie, modelo, sync)
  ui/Eyebrow.tsx, ui/ListRow.tsx, ui/OptionCard.tsx, ui/Segmented.tsx, ui/StepBar.tsx,
  ui/NextButton.tsx, ui/Chip.tsx, ui/BottomNav.tsx, ui/Sheet.tsx            [KIMI] (§A0)
  ui/Viewfinder.tsx                   [PULIDO MANUAL] (§A2)
  ui/BeanLoader.tsx                   [PULIDO MANUAL] (§A3)
  ui/ConfidenceRing.tsx               [KIMI] copiar `refs-componentes/06-revelado-resultados/mu-animated-circular-progress-bar` y cambiar colores a tokens
  ui/TipList.tsx                      [KIMI] (§A4)
  ui/LocationConsent.tsx              [KIMI] (§A7)
web/app/app.css                       [KIMI] estilos .aa4
web/lib/tips.ts                       [KIMI] catálogo de consejos con ícono (§A4)
web/lib/db.ts                         [KIMI] solo agregar campo opcional `geo` a Scan (§A7) + versión 2 de Dexie sin migración destructiva
```

---

# LANDING

Fondo general `--bg`. Secciones sin foto: fondo `--bg`, texto `--ink`. Secciones con foto: foto a sangre + velo (tokens.md §7) + texto blanco. Ancho de contenido `min(78rem, 100% - 40px)`, centrado. Padding vertical de sección: móvil 64 px, ≥ 1024 px 104 px. Cada sección empieza con un **eyebrow** (tokens §2) con número: `01 · EL PROBLEMA`.

Nav [KIMI]: la `PillNav` existente (r3.tsx) se mantiene, pero en monocromo: fondo `rgb(255 255 255 / .85)` + `backdrop-filter: blur(10px)`, borde `--line`, texto `--ink` 15 px/600, alto 48 px, radio pill, CTA a la derecha = `CoffeeButton` tamaño sm (alto 40 px) "Abrir la app".

### L1 · Entrada de hojas [PULIDO MANUAL] (Kimi: solo estructura estática)
- Archivos: `web/public/photos/r4/hojas/` (5 recortes WebP con alfa, 640 y 1200 px). Mock de cómo se ve cerrado: `docs/design/r4/mock-cortina-hojas-cerrada.jpg`.
- Capa `position: fixed; inset: 0; z-index: 50; pointer-events: none` sobre el hero. 5 `<img>`:
  | img | posición inicial (cerrada) | sale hacia |
  |---|---|---|
  | `hoja-racimo-izq` | `left:-18vw; top:-10vh; width:62vw` (móvil 95vw) | `translate(-70vw,-10vh) rotate(-18deg)` |
  | `hoja-racimo-der` | `right:-18vw; top:-6vh; width:62vw` | `translate(70vw,-8vh) rotate(18deg)` |
  | `hoja-par-izq` | `left:-8vw; bottom:-12vh; width:55vw` | `translate(-60vw,30vh) rotate(-10deg)` |
  | `hoja-par-der` | `right:-8vw; bottom:-12vh; width:55vw` | `translate(60vw,30vh) rotate(10deg)` |
  | `hoja-racimo-arriba` | `left:50%; top:-55vh; width:70vw; translateX(-50%)` | `translate(-50%,-90vh)` |
- Tiempo: espera a que cargue la imagen del hero (o 600 ms máx.), luego 1100 ms `--ease-out`, escalonado 0/60/120/120/40 ms. Leve desenfoque de profundidad: las 2 de abajo `filter: blur(1.5px)` (solo en ≥ 1024 px). Después de terminar: `display:none` (no queda nada en el DOM pintando).
- Solo la primera visita de la sesión (`sessionStorage`). Con `prefers-reduced-motion: reduce` o `navigator.connection.saveData`: no se muestra.
- Precarga: solo las variantes 640 en móvil, 1200 en ≥ 1024 px. Peso total ≤ 260 KB en móvil.

### Hero [KIMI]
- Foto: **propuesta nueva** `photos/r4/hero-roya-kiambu-{768,1280,1920}.webp` (hojas de café a pleno día, una con roya bien visible; Daniel Case, CC BY-SA 4.0). Alternativa si Emerson prefiere paisaje: `photos/r3/ladera-dia-*`. `object-fit: cover; object-position: 55% 45%`, `min-height: 100svh`.
- Velo: `linear-gradient(90deg, rgb(8 20 12 / .70) 0%, rgb(8 20 12 / .35) 55%, rgb(8 20 12 / 0) 100%)` (móvil: `180deg`, de `/0` arriba a `/.72` abajo).
- Contenido alineado abajo-izquierda, `padding-bottom: 12vh`, máx. 34ch:
  - Eyebrow blanco 80 %: `ROYA · OJO PARDO · MINADOR Y MÁS`
  - H1 Fraunces 600, `--type-display`, `--leading-display`, `--tracking-display`, blanco: "AgroAlerta te ayuda a ver la roya *a tiempo*." (itálica en "a tiempo").
  - Lead Archivo 400 `--type-lead` blanco 86 %, máx. 40ch: "Tomá una foto de la hoja. En segundos sabés qué tiene y qué hacer hoy, aunque no haya señal."
  - Botones (gap 12 px): `CoffeeButton` "Escanear una hoja" → `/app`; botón fantasma blanco (borde `rgb(255 255 255/.6)`, alto 52 px, pill) "Cómo funciona" → `#como-funciona`.
  - Crédito de foto abajo a la derecha, `--type-note`, blanco 60 %.

### L2 · El problema [KIMI] (`01 · EL PROBLEMA`)
- Fondo `--bg`. Grid ≥ 1024: 5/7 columnas. Izquierda: H2 Fraunces `--type-headline` "En 2012 la roya llegó al 70 % de los cafetales de Guatemala." + párrafo `--type-lead` `--ink-muted`: "Se dejaron de producir 700 000 quintales de café y se perdieron más de 70 000 empleos. La mayoría de quienes siembran café en el país son pequeños productores."
- Derecha: 3 cifras en fila (móvil: columna), separadas por divisoria vertical `--line`; cada una: número Archivo 720 `clamp(2.75rem,5vw,4rem)` `--ink` con `CountUp` (r3.tsx, 1200 ms) + rótulo `--type-ui` `--ink-muted` + fuente `--type-note` con link:
  1. `70 %` — "de los cafetales con roya (2012)" — Anacafé, El Cafetal n.º 35
  2. `700 000` — "quintales que no se produjeron" — misma
  3. `71 527` — "empleos perdidos (estimación)" — misma
  Links exactos en INVESTIGACION-R4 §1.
- Debajo, banda de foto `photos/r2/cosecha-*` alto 56vh con `MaskReveal` (§C2) y pie: "Detrás de cada quintal hay familias que viven del café." 

### L3 · A quién ayuda [KIMI] (`02 · A QUIÉN AYUDA`)
- H2: "Para quien no tiene un técnico cerca cuando aparece la mancha."
- Párrafo: "En Guatemala hay más de 125 000 caficultores y el 97 % trabaja en fincas pequeñas. Anacafé tiene 210 técnicos de campo: más o menos uno por cada 600 productores." Fuentes: Anacafé Memoria 2024-2025 y USDA FAS 2025 (decir "cálculo propio" para el 1/600 en la nota).
- 2 tarjetas lado a lado (móvil apiladas), fondo `--surface`, borde `--line-strong`, radio `--radius-xl`, padding 24, foto arriba 16:10 radio `--radius-lg`:
  1. **Pequeño productor** (foto `photos/mano.webp`): "Tu parcela, tu teléfono. Revisás una hoja y sabés qué hacer hoy, sin pagar una visita cada vez." Chip neutro `DISPONIBLE`.
  2. **Finca con trabajadores** (foto `photos/r2/cafetal-ladera-*`): "**Próximamente para fincas.** Tus empleados toman la foto y vos la mandás a revisar donde más importa. Cada foto guarda dónde se tomó, para que el técnico llegue directo." Chip neutro `PRÓXIMAMENTE` (borde `--line-strong`, sin color).
- Nota bajo las tarjetas `--type-meta` `--ink-muted`: "Una herramienta con inteligencia artificial para prevenir, pensada para quien no tiene otra opción."

### L4 · Qué hace y qué no [KIMI] (`03 · QUÉ HACE`)
- Dos columnas con divisoria vertical (móvil apiladas, divisoria horizontal). Columna "Sí hace" (ícono `Check` 20 px `--ink`), columna "No hace" (ícono `Minus`):
  - Sí: "Te dice qué puede tener la hoja y con cuánta seguridad." · "Te da consejos concretos de qué hacer hoy." · "Te recuerda volver a revisar la misma parcela." · "Te avisa cuándo es importante traer a un experto."
  - No: "No cura la roya ni reemplaza al técnico." · "No receta químicos ni dosis." · "No marca dónde está cada mancha: revisa la hoja completa."
- Debajo, frase grande Fraunces `--type-headline` con efecto text-reveal (§C3): "Detectar a tiempo puede salvar tu cosecha." + nota: "La roya se controla mejor si se actúa cuando apenas el 5 % de las hojas tiene manchas." Fuente: Avelino et al. 2015, Food Security.

### L5 · Cómo funciona [KIMI] (`04 · CÓMO FUNCIONA`, id `como-funciona`)
- Componente: stepper vertical de `refs-componentes/03-como-funciona-pasos/co-comp-526` (reimplementado sin radix). ≥ 1024: grid 6/6; izquierda los pasos, derecha una foto **sticky** (`top: 96px`, radio `--radius-xl`, 4:5) que cambia por paso (cross-fade 280 ms) cuando el paso entra al 50 % del viewport.
- Indicador: círculo 32 px, borde 1.5 px `--ink`, número Archivo 600 14 px; activo = fondo `--ink` texto blanco. Línea entre pasos 1.5 px `--line-strong`; la parte recorrida en `--ink` (scroll-driven §C2, fallback estático).
- Pasos (título Archivo 650 `--type-title`, texto `--type-body` `--ink-muted`, padding vertical 40):
  1. "Tomá la foto" — "Una hoja, de cerca y con luz. Si es la primera vez, la app te guía." — foto `photos/r3/sana-800.webp`
  2. "La app la revisa" — "El modelo corre en tu teléfono. Sin señal también funciona." — foto `photos/r2/hoja-roya-*`
  3. "Hacé lo que te dice" — "Consejos claros para hoy y cuándo volver a revisar. Si es grave, te dice que traigas a un experto." — captura de la pantalla Resultado (generar en el pulido; mientras tanto `photos/r3/ojo-pardo-800.webp`).

### L6 · Beneficios — bento [KIMI] (`05 · BENEFICIOS`)
- Base: `refs-componentes/02-bento-beneficios/mu-bento-grid` (jerarquía), grid ≥ 1024: `grid-template-columns: repeat(3,1fr); grid-auto-rows: 15rem; gap: 12px`; móvil 1 columna, `auto-rows: auto`, mín. 11rem.
- Celdas (fondo `--surface`, borde `--line-strong`, radio `--radius-xl`, padding 24; ícono lucide 24 px en cuadro 44 px borde `--line-strong` radio `--radius-md`; título 650 18 px; texto 15 px `--ink-muted`):
  | # | span | contenido |
  |---|---|---|
  | 1 | col 1–2, row 1–2 | **foto a sangre** `photos/r4/hero-roya-kiambu-1280.webp` con velo y texto blanco: "Detecta 6 problemas comunes" + lista: roya, ojo pardo, phoma, manchas de la cereza, minador, ácaro rojo |
  | 2 | col 3, row 1 | `WifiOff` "Funciona sin señal" — "El análisis corre en tu teléfono." |
  | 3 | col 3, row 2 | `ListChecks` "Consejos para hoy" — "Qué hacer, en pasos cortos." |
  | 4 | col 1, row 3 | `MapPinned` "Por finca y parcela" — "Cada foto queda en su parcela, con historial." |
  | 5 | col 2, row 3 | `CalendarClock` "Te recuerda volver" — "Fecha para revisar de nuevo." |
  | 6 | col 3, row 3 | `ShieldCheck` "Tus fotos son tuyas" — "Se guardan en tu teléfono." |
- Hover (solo puntero fino): borde `--ink`, `translateY(-2px)`, 200 ms. Sin brillos ni gradientes.

### L7 · Las enfermedades [KIMI] (`06 · QUÉ PUEDE DETECTAR`)
- Fila horizontal con scroll-snap (móvil) / grid 3×2 (≥ 1024). Tarjeta: foto 4:3 radio `--radius-lg` + nombre 650 18 px + "cómo se ve" 15 px `--ink-muted` + link "Ver guía" → `/guias/...` existentes.
- Fotos y textos: los de `lib/guias.ts` y `photos/r3/*-800.webp` (roya → `photos/r2/hoja-roya-800.webp`). Créditos en tooltip/pie.

### L8 · Demo de la app [KIMI] (`07 · ASÍ SE VE`)
- Reutilizar `DemoTabs` (r3.tsx): marco de teléfono 320×660, radio `--radius-2xl`, borde 10 px `--ink`. Pestañas (control segmentado §A0.4): "Escanear" · "Resultado" · "Mis cosechas". Cada pestaña muestra la pantalla de la app R4 **estática** (mismos componentes de `components/pwa/ui`, datos EJEMPLO). Rótulo arriba del teléfono `--type-note`: "EJEMPLO CON DATOS INVENTADOS".

### L9 · Estadísticas [KIMI base] (`08 · LO QUE ESTÁ EN JUEGO`)
- Sección con foto a sangre `photos/r2/cafetal-ladera-1136.webp` (≥ 1024: `photos/r3/ladera-dia-1920.webp`), velo tokens §7, `MaskReveal`. Encima, grid ≥ 1024 `7/5`, gap 16; móvil apilado. Todo en tarjetas `.glass` (tokens §7), padding 24.
- **Tarjeta A (grande): barras "Lo que perdió la región en 2012-13".** Basado en `01-estadisticas-glass-graficas/sh-chart-bar-default` (estructura) reimplementado con `<div>`s. Barras horizontales (empleos perdidos, fuente ICO ED 2157/13): Honduras 100 000 · Dominicana 105 500 · **Guatemala 75 000** · Nicaragua 32 000 · Panamá 30 000 · Costa Rica 14 000 · El Salvador 13 444 · Jamaica 3 640. Orden de mayor a menor. Barra: alto 12 px, radio pill, fondo blanco 18 %, relleno blanco 85 %; **Guatemala** relleno blanco 100 % + etiqueta 650. Animación: `transform: scaleX(0→1)` origen izquierda, 900 ms `--ease-out`, escalonado 70 ms, al entrar al 35 % del viewport, una vez. Pie: "Fuente: ICO, informe ED 2157/13 (13 may 2013), datos PROMECAFE."
- **Tarjeta B: "Hasta 40 %"** número 720 `clamp(3rem,6vw,5rem)` + "de la producción agrícola del mundo se pierde cada año por plagas y enfermedades." Fuente FAO.
- **Tarjeta C: área "Actuar a tiempo"** (svg 100 % × 140 px): dos curvas de ejemplo didáctico rotuladas "ILUSTRATIVO, NO SON DATOS": "Si se actúa al 5 % de hojas" (línea blanca sólida, baja) vs "Si se espera" (línea blanca 50 %, discontinua, sube). Dibujo con `stroke-dashoffset` 1200 ms. Texto: "Empezar el control al 5 % de incidencia funcionó mejor que esperar al 10 %." Fuente: UFV/LOCUS (link INVESTIGACION §4).
- **Tarjeta D:** `+32 % a +38 %` "más producción con control de la roya frente a no controlarla (ensayo de campo, Brasil)". Fuente UFV.
- Prohibido: "AgroAlerta salva X %". No hay estudio de la app.

### L10 · Sin señal [KIMI] (`09 · SIN SEÑAL`)
- Mantener bloque existente (foto `ladera-dia`), texto: "En el cafetal casi nunca hay internet. La app revisa la foto en tu teléfono y guarda todo. Cuando vuelve la señal, pide una segunda opinión."

### L11 · Preguntas frecuentes [KIMI] (`10 · PREGUNTAS`)
- Acordeón nativo `<details>` (borde inferior `--line`, fila 64 px, ícono `Plus` que rota 45° al abrir, 200 ms). Preguntas:
  1. "¿Reemplaza al técnico?" — "No. Te ayuda a ver a tiempo y te dice qué hacer hoy. Si el caso es grave, te recomienda traer a un experto."
  2. "¿Necesito internet?" — "No para revisar la foto. Solo para la segunda opinión y para ver mapas."
  3. "¿Qué tan seguro es el resultado?" — "Siempre te mostramos el porcentaje de seguridad. En el campo los modelos fallan más que en pruebas; si dudás, sacá otra foto." + link `docs/model-report.md`.
  4. "¿Guardan mi ubicación?" — "Solo si vos lo permitís. La ubicación se guarda con cada foto, en tu teléfono, para que sepás en qué parte de la finca estaba la mancha. Podés quitar el permiso cuando querás." (link a Términos §A7)
  5. "¿Cuánto cuesta?" — "Es un proyecto en desarrollo y por ahora es gratis."
  6. "¿Sirve para fincas con trabajadores?" — "Viene pronto: tus empleados toman la foto y vos la mandás a revisar donde más importa."

### L12 · Cierre [KIMI]
- Foto `photos/r2/solola-ocaso-*`, velo, H2 Fraunces blanco "Revisá tu cafetal hoy." + `CoffeeButton` "Abrir AgroAlerta". Footer: créditos de fotos (link a CREDITOS), Términos y privacidad, GitHub. Texto `--type-note`.

### Componentes de la landing
- **C1 CoffeeButton** [KIMI base / PULIDO MANUAL ola] — `refs-componentes/04-boton-relleno-cafe`. Reposo: fondo `--surface`, borde 1.5 px `--cafe`, texto `--cafe` 600 15 px, alto 52 (sm 40), padding 0 24, pill. Hover/focus-visible: capa `.liquid` sube de `height:0` a `100%` en 600 ms `--ease-out`, color `--cafe`, texto a blanco. Sobre foto: reposo fondo blanco, borde blanco. Active: `scale(.98)`. Kimi: relleno plano (sin ola). Pulido: ola Uiverse (2 óvalos rotando 5 s, solo durante hover).
- **C2 MaskReveal** [KIMI] — `refs-componentes/08-transicion-mascara-scroll`. `@supports (animation-timeline: view())`: `clip-path: inset(12% 6% 12% 6% round 28px)` → `inset(0 0 0 0 round 0)`, `animation-timeline: view(); animation-range: entry 0% cover 35%`. Sin soporte: sin animación, imagen visible.
- **C3 TextReveal** [KIMI] — palabras en `<span>`, `opacity .18 → 1` con `animation-timeline: view()` escalonado por `animation-range`. Sin soporte: opacidad 1.

---

# APP (`/app`, estilo Open2 en blanco)

Fondo `--bg`. Texto `--ink`. Margen lateral 20 px. Ancho máx. 480 px centrado (en escritorio, el resto `--surface-2`). Safe areas: `padding-bottom: calc(96px + env(safe-area-inset-bottom))` para la nav.

## A0 · Piezas base [KIMI]
1. **Eyebrow** — tokens §2 + opcional contador a la derecha (`BENEFICIOS DESTACADOS 3` → aquí p. ej. `TUS PARCELAS 3`) y divisoria `--line` 1 px debajo, margen inferior 12 px.
2. **ListRow** (alto mín. 64, padding 12 0, borde inferior `--line`): cuadro 44×44 radio `--radius-md` borde `--line-strong` fondo `--surface` con foto miniatura o ícono 20 px · columna: etiqueta `--type-note` 600 tracking `.16em` mayúsculas `--ink-subtle` + título 600 16 px `--ink` + meta 13 px `--ink-muted` · al final `ChevronRight` 18 px `--ink-subtle`.
3. **OptionCard** (radio `--radius-lg`, borde 1 px `--line-strong`, padding 16, alto mín. 72): ícono 24 + título 600 16 + subtítulo 14 `--ink-muted`. Seleccionada: borde 1.5 px `--ink`, fondo `--surface-2`, check `CheckCircle2` 20 px `--ink` arriba a la derecha. `<input type="radio">` oculto accesible.
4. **Segmented** (de `sh-tabs`): contenedor pill, borde `--line-strong`, padding 4, alto 44; ítem activo fondo `--ink` texto blanco 600 14; inactivo texto `--ink-muted`. Transición 200 ms.
5. **StepBar**: texto `PASO 01 / 03` (eyebrow) + barra de 2 px `--line` con relleno `--ink` (ancho = paso/total), transición 280 ms.
6. **NextButton** (`10-boton-siguiente-stepper-onboarding/uiverse-vinodjangid07_lucky-bulldog-57` + lógica `co-comp-521`): ancho 100 %, alto 52, pill, fondo `--ink`, texto blanco 600 15 a la izquierda (padding-left 24), círculo 40 px blanco a la derecha (margen 6) con `ArrowRight` 18 `--ink`; `:active` la flecha `translateX(4px)`. En el último paso el texto pasa a "Empezar". Botón "Atrás" = texto 15 `--ink-muted` arriba a la izquierda (44×44), no un botón grande.
7. **Chip**: alto 24, padding 0 10, radio pill, `--type-note` 650 mayúsculas tracking `.08em`. Variante neutra: borde `--line-strong`, texto `--ink-muted`. Variantes de estado SOLO para el semáforo: `SANA` (`--ok` sobre `--ok-bg`), `VIGILAR` (`--watch`/`--watch-bg`), `ACTUAR` (`--act`/`--act-bg`).
8. **BottomNav** (flotante): `left/right 12px; bottom: calc(12px + env(safe-area-inset-bottom))`, alto 64, radio pill, fondo `--surface`, borde `--line`, `--shadow-float`. 3 ítems de línea (`Home`/"Inicio", `Sprout`/"Mis cosechas", `Settings`/"Ajustes") 22 px + texto 11 px 600; activo `--ink` con punto 4 px debajo, inactivo `--ink-subtle`. Al centro, **acción destacada** (patrón "APLICAR" de Open2): píldora 56×44 fondo `--cafe` con `Camera` 22 blanco → abre Escanear. Es el único color de la nav.
9. **Sheet** (hoja inferior): radio superior `--radius-xl`, fondo `--surface`, `--shadow-sheet`, asa 36×4 `--line-strong` centrada arriba (margen 8).

## A1 · Bienvenida (primera vez) [KIMI]
3 pasos con StepBar + NextButton:
1. `PASO 01 / 03` — título 30 px 720 tracking `-.025em`: "Hola. Revisemos tu café." — texto: "Con una foto de la hoja te decimos qué puede tener y qué hacer hoy."
2. `PASO 02 / 03` — "¿Cómo es tu cafetal?" — OptionCards: `Sprout` "Una parcela" / "Tengo un terreno pequeño" · `MapPinned` "Una finca con parcelas" / "Quiero ordenarlo por partes". (Guarda `mode` como hoy.)
3. `PASO 03 / 03` — "¿Cómo te llamamos?" — input alto 52, radio `--radius-md`, borde `--line-strong`, foco borde `--ink` 1.5 px. "Saltar" texto a la derecha.
(El registro detallado de finca/parcela es opcional y se hace después, como ya funciona.)

## A1b · Inicio (tab `scan`) [KIMI]
- Arriba (padding-top 24): fecha `--type-meta` `--ink-subtle` mayúsculas ("DOMINGO 6 DE DICIEMBRE") · saludo Archivo 720 30 px/1.05 `-.025em`: "Hola, Emerson" (nombre guardado; si no hay: "Hola").
- **Botón Escanear grande** (único elemento de color): tarjeta ancho 100 %, alto 168, radio `--radius-xl`, fondo `--cafe`, texto blanco: ícono `Camera` 32 en círculo 64 blanco 14 %; título 650 22 "Escanear una hoja"; sub 14 blanco 80 % "Funciona sin señal". `:active scale(.98)`. Debajo, link texto `--ink` 15 600 "Subir una foto de la galería".
- Eyebrow `ÚLTIMAS REVISIONES` + 3 ListRow (miniatura de la foto, etiqueta = nombre de parcela, título = resultado, meta = "hace 2 días · 82 %", chip de semáforo a la derecha en lugar del chevron). Vacío: "Todavía no revisaste ninguna hoja."
- Eyebrow `TUS PARCELAS 3` + ListRows de parcelas (cuadro con ícono `MapPinned`, etiqueta = finca, título = parcela, meta = "Última revisión: 3 dic").

## A2 · Cámara / visor [PULIDO MANUAL] (Kimi: layout estático)
- Pantalla completa negra. Video `object-fit: cover`. Cuadro guía centrado, 78vw × 78vw (máx. 360), radio `--radius-sm`; fuera del cuadro `box-shadow: 0 0 0 100vmax rgb(0 0 0 / .45)` (técnica de `05-escaner-camara/html5-qrcode--visor-esquinas.ts`). 4 esquinas en L blancas: brazo 32 px, grosor 4 px, radio 6 px, separadas 0 px del borde.
- Arriba: botón cerrar `X` 44×44 blanco; chip de parcela elegida (neutro sobre negro: borde blanco 40 %, texto blanco) "Parcela: El Mirador ▾".
- Texto guía sobre el cuadro, 15 600 blanco: "Poné una hoja dentro del cuadro". Debajo del cuadro, 13 blanco 70 %: "Con luz, de cerca, sin moverte".
- Abajo (centro, `bottom: 40px + safe-area`): **obturador** 76 px: aro blanco 4 px + círculo interior 60 px blanco (Locket/Daze, `refs-refero/01-02`); `:active` interior escala .9. A la izquierda (48 px) miniatura de galería; a la derecha `Zap` flash 44 px.
- Al capturar: flash blanco 120 ms (`opacity 0→.8→0`), la foto se congela en el cuadro y pasa a A3.

## A3 · Analizando — grano que se llena [PULIDO MANUAL] (Kimi: estructura + fases con texto)
- Fondo `--bg`. Arriba la foto capturada (cuadrada, radio `--radius-xl`, 72vw máx. 320) con **línea de escaneo**: banda 2 px blanca + halo `linear-gradient(transparent, rgb(255 255 255/.35), transparent)` 48 px, `translateY` de arriba a abajo 1.6 s `--ease-swing` `alternate infinite` mientras dure. Sin marcas sobre la hoja (regla 0.3).
- Debajo, **BeanLoader** 96×128 (`refs-componentes/09-grano-carga`): SVG grano de café (contorno ovalado 2 px `--ink` + surco en S) como `clipPath`; relleno `--cafe` sube por **fases** (no lineal) con ola de superficie (óvalo rotando, Uiverse):
  | fase | nivel | texto (16 600 `--ink`) | sub (14 `--ink-muted`) |
  |---|---|---|---|
  | 1 | 0 → 30 % en 500 ms | "Preparando la foto" | "Ajustando luz y tamaño" |
  | 2 | 30 → 75 % mientras corre el modelo | "Revisando la hoja" | "El modelo corre en tu teléfono" |
  | 3 | 75 → 100 % en 400 ms | "Preparando consejos" | — |
  Al llegar a 100 %: el relleno pasa de `--cafe` a `--cereza` en 400 ms ("madura") + `scale 1→1.06→1` 300 ms, y se pasa a A4. Si el modelo tarda > 6 s: el nivel se queda en 75 % con ola lenta y aparece "Sigue revisando… no cierres la app".
- Lista de fases a la izquierda del texto con `Check` 16 px cuando termina cada una (patrón `refs-refero/09-introspect-analyzing-checklist`).
- Sin modelo / sin señal: salta a la pantalla "En espera" existente (no se inventa resultado).

## A4 · Resultado — aparece por partes [KIMI estructura + PULIDO MANUAL tiempos]
Orden y tiempos (CSS keyframes de `06-revelado-resultados/mu-blur-fade`: `opacity 0→1`, `translateY(6px)→0`, `filter: blur(6px)→0`, 400 ms, `--ease-out`):
1. **0 ms — Foto** (radio `--radius-xl`, 16:12) con la etiqueta de parcela encima abajo-izquierda (chip neutro sobre foto). Sin marcas.
2. **200 ms — Diagnóstico**: eyebrow `RESULTADO` · título 720 28 px "Roya" (label del catálogo) · a la derecha `ConfidenceRing` 64 px (de `mu-animated-circular-progress-bar`, trazo 6, pista `--line`, valor `--ink`, número 600 15 "82 %", texto abajo 11 `--ink-subtle` "seguridad"). Debajo, **semáforo**: 3 puntos 12 px en fila (gris `--line-strong` los apagados, el encendido con su color) + Chip de estado (`ACTUAR`/`VIGILAR`/`SANA`) + texto 14 `--ink-muted` "Revisá de nuevo en 7 días".
   - Si confianza < 60 %: bajo el título, texto 14 `--ink-muted`: "No estamos tan seguros. Sacá otra foto con más luz." + botón secundario "Sacar otra foto".
   - Alternativas (`alts`): "También podría ser: Ojo pardo 11 %" en 13 `--ink-subtle`.
3. **400 ms + 160 ms por ítem — Consejos** (lo más importante): eyebrow `QUÉ HACER HOY 3`; `TipList`: cada consejo = fila con cuadro 44 px (borde `--line-strong`, radio `--radius-md`, ícono lucide 24 `--ink`) + texto 16/1.45 `--ink`, borde inferior `--line`, padding 14 0. **El ícono corresponde exactamente a la acción** (catálogo §A4.1). Monocromo.
4. **Tras los consejos (+200 ms) — Nota grave** (solo si `light === "act"` y confianza ≥ 70 %): tarjeta fondo `--cereza-suave`, borde izquierdo 4 px `--cereza`, radio `--radius-lg`, padding 16: ícono `AlertTriangle` 20 `--cereza` + título 650 16 `--cereza` "Importante: traé a un experto" + texto 14 `--ink`: "Si ves esto en muchas hojas o en varias matas, buscá a un técnico de Anacafé o de tu cooperativa esta semana." **Es una nota, no la respuesta principal**: va después de los consejos.
5. **Botones finales** (fijos abajo, fondo `--bg` con borde superior `--line`, padding 12 20): primario `--hoja` alto 52 pill texto blanco "Guardar en mi parcela" (color permitido: acción destacada) + secundario texto `--ink` "Escuchar consejos" (`Volume2`, usa `voiceLine`).

### A4.1 · Catálogo de consejos con ícono (`web/lib/tips.ts`) [KIMI]
Reemplaza `today: string[]` por `tips: {icon: LucideName, text: string}[]` manteniendo `today` derivado (`tips.map(t=>t.text)`) para no romper `voiceLine`, tests ni sync. Textos conservadores (no recetan químicos ni dosis):

| Clase | ícono → consejo |
|---|---|
| Roya (`Rust`) | `ScanSearch` → "Volteá la hoja y buscá polvo anaranjado." · `Flag` → "Marcá la mata para volver a verla." · `Trees` → "Revisá 10 matas alrededor y contá cuántas tienen manchas." · `SunMedium` → "Si hay mucha sombra y humedad, pedí consejo para regularla." · `CalendarClock` → "Volvé a revisar en 7 días." |
| Ojo pardo (`Cercospora Brown Eye Spot`) | `ScanSearch` → "Buscá manchas redondas con centro claro." · `Sprout` → "Las matas débiles se enferman más: revisá su abono." · `Trees` → "Mirá las matas de al lado." · `CloudRain` → "Sacá otra foto después de la lluvia." |
| Phoma | `Thermometer` → "Aparece con frío y viento: fijate en las partes altas y expuestas." · `Scissors` → "Anotá si los brotes nuevos se están secando." · `CalendarClock` → "Volvé a revisar en 5 días." |
| Manchas (`Berry Blotch`) | `Cherry` → "Mirá también las cerezas cercanas." · `Trash2` → "No dejés hojas enfermas en el suelo." · `CalendarClock` → "Volvé a sacar foto en una semana." |
| Minador (`Leaf Miner`) | `ScanSearch` → "Buscá caminitos claros dentro de la hoja." · `Leaf` → "Revisá los brotes nuevos." · `ClipboardList` → "Anotá si es una mata o varias." |
| Ácaro rojo (`Red Spider Mite`) | `Sun` → "Mirá el envés con buena luz." · `Droplets` → "Aparece más en época seca: fijate en hojas bronceadas." · `CalendarClock` → "Volvé en unos días al mismo lugar." |
| Sana (`Healthy`) | `ScanSearch` → "Mirá el envés de otras tres hojas." · `Route` → "Seguí el recorrido de la parcela." · `Images` → "Guardá esta foto para comparar después." |
Si un ícono no existe en lucide-react 0.468, usar `Leaf` y anotarlo en el PR. Nada de regadera para la roya (no es un problema de riego).

## A5 · Mis cosechas (fincas y parcelas) [KIMI]
- Título 30 px 720 "Mis cosechas". Segmented: "Parcelas" · "Historial".
- **Parcelas:** Eyebrow por finca (`FINCA EL MIRADOR · 3 PARCELAS`) + ListRows de parcelas: cuadro con miniatura de la última foto; etiqueta = variedad ("CATURRA"); título = nombre ("Lote de arriba"); meta = "Última revisión: 3 dic · Roya"; a la derecha punto de semáforo 10 px del último resultado. Al final: botón **"Nueva parcela"** (alto 52, pill, fondo `--cafe`, texto blanco, `Plus`) — color permitido (acción de Mis cosechas).
- **Detalle de parcela:** encabezado: etiqueta finca (eyebrow) + nombre 28 px 720 + meta "1,2 ha · 1 450 m · Caturra". Botón **"Escanear esta parcela"** `--cafe`. Gráfica simple "Revisiones por mes" (barras verticales `<div>`, alto 96, barras `--ink` 100 % / meses sin revisión `--line`; etiquetas 11 `--ink-subtle`) + leyenda de semáforo. Lista tipo agenda (patrón Open2 `o2-agenda`): fecha grande a la izquierda (día 720 24 px + mes `--type-note` mayúsculas) · resultado 600 16 · meta "82 % · 3 consejos" · chip de semáforo · si hay ubicación, `MapPin` 14 + "Con ubicación".
- **Historial:** Segmented "Esta semana" · "Antes" + lista agenda de todas las revisiones.
- Datos de demo EJEMPLO (inventados, `lib/demo.ts`): Finca "El Mirador" (Chimaltenango) con parcelas "Lote de arriba" (Caturra, 1,2 ha), "La quebrada" (Bourbon, 0,8 ha), "Junto al camino" (Catuaí, 0,5 ha); 9 revisiones entre oct y dic 2026 con mezcla Sana/Roya/Minador.

## A6 · Ajustes [KIMI]
Lista de ListRows agrupadas con eyebrows: `MODELO` (OptionCards "Completo · 48 MB" / "Ligero · 5 MB" como hoy, con aviso si el ligero no está) · `UBICACIÓN` (switch "Guardar dónde tomo cada foto", estado del permiso, link "Por qué la pedimos") · `DATOS` (exportar copia, borrar) · `ACERCA` (Términos y privacidad, informe del modelo, versión). Sin color.

## A7 · Ubicación opcional con consentimiento [KIMI]
- **Datos:** `Scan.geo?: { lat: number; lng: number; accuracy: number; at: string } | null`. Dexie `version(2)` con el mismo esquema de índices (no se indexa `geo`), sin borrar datos. Se guarda **offline** con `navigator.geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 })` en el momento de la captura; si falla o tarda, la foto se guarda sin `geo` (nunca bloquea).
- **Permiso (diálogo propio ANTES del permiso del navegador)**, la primera vez que se va a capturar: Sheet con ícono `MapPin` 28 en cuadro 56, título 650 20 "¿Guardamos dónde tomaste la foto?", texto 15 `--ink-muted`: "Así sabés en qué parte de la finca estaba la mancha y un técnico puede llegar directo. La ubicación se queda en tu teléfono. Funciona sin internet." · lista con `Check`: "Es opcional" · "Podés quitarlo en Ajustes" · "No la compartimos con nadie". Botones: primario `--ink` "Sí, guardar ubicación" (llama al permiso real) · secundario texto "Ahora no". Guarda la decisión en `Meta` (`geoConsent: "si" | "no"`) y no vuelve a preguntar si dijo no (salvo desde Ajustes).
- En Resultado y Detalle: si hay `geo`, fila "Ubicación guardada · ±12 m" + "Ver en el mapa" (abre `https://www.openstreetmap.org/?mlat=..&mlon=..#map=18/..` solo si hay conexión; sin conexión el link se muestra deshabilitado con "Se ve cuando haya señal").
- **Términos y privacidad** (página `/terminos` [KIMI], texto plano 16/1.55, máx. 64ch): sección "Ubicación": qué se guarda (coordenadas y precisión de cada foto), para qué (ubicar la mancha en tu finca), dónde (solo en tu teléfono; si usás la segunda opinión, la foto se envía al servidor **sin** la ubicación), cómo quitarla (Ajustes › Ubicación, y borrar datos). Mencionarla también en FAQ L11.4.
- **No construir** avisos al encargado ni cuentas multiusuario: el "modo finca con empleados" es futuro y solo aparece como "Próximamente" en la landing (L3). El backend multiusuario no existe.

## 2. Orden de trabajo
1. **Kimi, ronda única** con este archivo + `refs-componentes/tokens.md` + los README de `refs-componentes/` + archivos actuales (`web/app/page.tsx`, `landing.css`, `app.css`, `components/pwa/AgroApp.tsx`, `lib/catalog.ts`, `lib/db.ts`, `lib/demo.ts`, `components/landing/r3.tsx`). Salida: todos los [KIMI]. Debe pasar `npm run typecheck` y `npm test`.
2. **Pulido manual** en el box: LeafIntro, Viewfinder, BeanLoader, ola del CoffeeButton, tiempos del Resultado, y revisión de todo con capturas (headless Chrome, 390×844 y 1440×900), puntaje /10 con fortalezas, fallas y "bien pero…", iterando hasta 9.
3. Cursor solo si algo se traba.

## 3. Checklist de aceptación
- [ ] Ninguna marca/caja sobre la foto en Analizando ni Resultado.
- [ ] Color de café solo en: Escanear (inicio + nav central), Nueva parcela / Escanear esta parcela, Guardar en mi parcela, nota grave, CTA landing. Nada más.
- [ ] Toda cifra con fuente y link; ninguna cifra de "lo que salva AgroAlerta".
- [ ] Consejos antes que la nota de experto; nota solo en `act` con ≥ 70 %.
- [ ] Ubicación: diálogo propio → permiso; "Ahora no" funciona; sin señal guarda igual.
- [ ] `prefers-reduced-motion` deja todo visible; Lighthouse móvil ≥ 85 performance; landing ≤ 1,2 MB primera carga.
- [ ] Sin dependencias nuevas.
