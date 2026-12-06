# tokens.md · Sistema de diseño AgroAlerta R4

Derivado de valores reales: `00-tokens-sitios-referencia/app.open2.io.md` (escala de tipo, espaciado, tracking, easing, radios, tinta/líneas), Mercury (escala de radios), Fable/Rox (serif editorial sobre foto), y la paleta café del proyecto (`docs/design/tokens.css`). Todo valor de abajo es **exacto**: no inventar otros.

## 0. Regla de color (Emerson, 6 dic 2026, obligatoria)
Como Open2: **la UI es casi monocroma** (blanco roto, negro, grises).
Los colores del café (**cereza, café tostado, verde hoja**) van SOLO en **pocos botones de acción destacados** donde tienen que resaltar:
- **Escanear** (botón principal / obturador) → `--cafe`, al terminar el análisis madura a `--cereza`.
- **Ver resultado / Ver consejos** → `--hoja`.
- **Acciones de Mis cosechas** (Nueva parcela, Escanear esta parcela) → `--cafe`.
- **Alerta grave** ("Importante: traé a un experto") → `--cereza`.
- **CTA de la landing** (botón que se llena de café) → `--cafe`.

**Nunca** en: menús, nav inferior, listas, etiquetas/eyebrows, chips de navegación, encabezados, íconos decorativos, bordes, fondos de sección de la app.
Única excepción funcional: el **semáforo del resultado** (punto + palabra) usa `--ok` / `--watch` / `--act`, porque es el dato, no decoración. Un máximo de **2 elementos de color por pantalla** en la app.
En la landing el rojo solo aparece en las fotos (cerezas maduras, manchas de roya). Nunca como color de UI.

## 1. Color
```css
:root{
  /* Neutros (95 % de la UI) */
  --bg:            #FCFCFA;  /* blanco roto (Open2 fiji-sands-50 #FEFDF9 neutralizado, sin amarillo) */
  --surface:       #FFFFFF;
  --surface-2:     #F3F3F1;  /* tarjeta seleccionada, fila presionada */
  --ink:           #141414;  /* Open2 --color-ink-black */
  --ink-muted:     color-mix(in srgb, #141414 62%, #FCFCFA); /* ≈ #6A6A68 texto secundario */
  --ink-subtle:    #737371;  /* eyebrows; Open2 usa 46 % (≈#8C8C8A, 3.3:1), aquí se oscurece para pasar AA */
  --line:          color-mix(in srgb, #141414 12%, transparent); /* divisorias finas */
  --line-strong:   color-mix(in srgb, #141414 32%, transparent); /* borde de tarjeta/opción */
  /* Fallback sin color-mix */
  --ink-muted-fb:#6A6A68; --line-fb:#E4E4E2; --line-strong-fb:#B9B9B7;

  /* Café (solo acciones destacadas, ver §0) */
  --cafe:          #4A2A1A;  /* tostado */
  --cafe-crema:    #8A5A3B;  /* ola del líquido */
  --cereza:        #B3262A;  /* cereza madura, alerta grave */
  --cereza-suave:  #FBE9E8;  /* fondo de la nota grave */
  --hoja:          #1F6B45;  /* verde hoja (tokens.css) */
  --hoja-deep:     #0E3D28;

  /* Semáforo (solo resultado) */
  --ok:#1F7A4A;   --ok-bg:#E6F2EA;
  --watch:#8A5600; --watch-bg:#FBF0DC;
  --act:#B3262A;  --act-bg:#FBE9E8;
}
```
Contraste comprobado (WCAG 2.2 AA, texto normal): `#fff` sobre `--cafe` 12.8:1, sobre `--hoja` 6.5:1, sobre `--cereza` 6.5:1; `--ink` sobre `--bg` 17.9:1; `--ink-muted-fb` sobre `--bg` 5.3:1; semáforo sobre su fondo: ok 4.6:1, watch 5.5:1, act 5.6:1; `--ink-subtle` #737371 sobre `--bg` 4.6:1 (AA).

## 2. Tipografía
- **App y cuerpo de la landing:** `Archivo` (variable, SIL OFL, Google Fonts; es la sans de Open2 `--o2-font-sans`). Pesos 400/500/600/650/720.
- **Titulares de la landing:** `Fraunces` (ya en el proyecto, OFL), opsz alto, peso 600; itálica para la palabra clave del H1 (patrón Douze/Fable).
- Cargar con `next/font/google`, `display: swap`, subset `latin`.

| Token | Valor (de Open2) | Uso |
|---|---|---|
| `--type-display` | `clamp(2.5rem, 6.4vw, 4.75rem)` | H1 landing |
| `--type-headline` | `clamp(1.75rem, 3.6vw, 2.75rem)` | H2 de sección |
| `--type-title` | `clamp(1.375rem, 2.4vw, 1.875rem)` | saludo "Hola, Emerson" (app: fijo 30px), títulos de tarjeta grande |
| `--type-lead` | `clamp(1.0625rem, 1.4vw, 1.25rem)` | bajadas |
| `--type-body` | `1rem` | texto |
| `--type-ui` | `.9375rem` | botones, filas |
| `--type-meta` | `.8125rem` | eyebrows, metadatos |
| `--type-note` | `.6875rem` | chips, fuentes de cifras |
| `--leading-display` `.88` · `--leading-title` `1.05` · `--leading-body` `1.55` · `--leading-meta` `1.45` |
| `--tracking-display` `-.045em` · `--tracking-title` `-.025em` · `--tracking-label` `.03em` · `--tracking-eyebrow` `.16em` |

Eyebrow (copiado de la medida de Open2): `font: 600 var(--type-meta)/1.45 Archivo; letter-spacing:.16em; text-transform:uppercase; color:var(--ink-subtle)`.

## 3. Espaciado (Open2)
`--space-3xs .25rem (4) · --space-2xs .5rem (8) · --space-xs .75rem (12) · --space-sm 1rem (16) · --space-md 1.5rem (24) · --space-lg 2.5rem (40) · --space-xl 4rem (64) · --space-2xl 6.5rem (104) · --space-3xl 10rem (160)`
- App: margen lateral de pantalla 20 px; separación entre bloques 24 px; dentro de tarjeta 16 px.
- Landing: padding vertical de sección `--space-2xl` (móvil `--space-xl`); ancho máximo `--column: 78rem`; medida de texto `--measure 34ch` / `--measure-wide 52ch`.

## 4. Radios
`--radius-sm 6px` (esquinas del visor, chips cuadrados) · `--radius-md 10px` (cuadro de logo/ícono en filas, inputs) · `--radius-lg 14px` (tarjetas de opción, tarjetas de lista) · `--radius-xl 20px` (hojas inferiores/sheets, tarjeta de resultado, bento) · `--radius-2xl 28px` (marco del teléfono en la demo) · `--radius-pill 999px` (botones, nav, segmentado).

## 5. Bordes y sombras
- Borde por defecto: `1px solid var(--line-strong)`; divisorias: `1px solid var(--line)`. Tarjeta seleccionada: borde `1.5px solid var(--ink)` + fondo `--surface-2` + check 20 px negro arriba a la derecha.
- Sombras: casi nunca. Solo:
  - `--shadow-float: 0 1px 2px rgb(20 20 20 / .10), 0 18px 40px -24px rgb(20 20 20 / .45)` (de Open2) → nav inferior flotante y botón Escanear.
  - `--shadow-sheet: 0 -8px 30px rgb(20 20 20 / .08)` → hoja inferior del resultado.

## 6. Movimiento
`--ease-out: cubic-bezier(.16,1,.3,1)` (Open2) · `--ease-swing: cubic-bezier(.37,0,.63,1)` · `--dur-fast 160ms · --dur-base 200ms · --dur-slow 280ms · --dur-reveal 400ms`.
Solo `transform`, `opacity`, `clip-path`. Todo dentro de `@media (prefers-reduced-motion: no-preference)`.

## 7. Landing glass (estadísticas sobre foto)
```css
.glass{background:rgb(255 255 255 / .10);border:1px solid rgb(255 255 255 / .26);border-radius:var(--radius-xl);
  box-shadow:inset 0 1px 0 rgb(255 255 255 / .18);color:#fff}
@supports (backdrop-filter: blur(1px)){.glass{backdrop-filter:blur(14px) saturate(1.15)}}
@supports not (backdrop-filter: blur(1px)){.glass{background:rgb(10 28 18 / .78)}}
```
Debajo, la foto lleva un velo `linear-gradient(180deg, rgb(8 20 12 / .55), rgb(8 20 12 / .75))` para que el texto blanco pase AA.

## 8. Tamaños táctiles
Mínimo 44×44 px (preferido 48). Botones primarios 52 px de alto. Obturador Escanear 76 px. Filas de lista 64 px. Ítems de nav 48 px.

## 9. Íconos
`lucide-react` (ya instalado), trazo 1.75, 22 px en nav, 20 px en filas, 24 px en consejos dentro de cuadro 44 px `--radius-md` con borde `--line-strong` y fondo `--surface` (monocromo; el color no va en íconos).
