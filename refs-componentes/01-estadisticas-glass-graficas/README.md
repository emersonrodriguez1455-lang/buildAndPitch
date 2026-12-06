# 01 · Estadísticas glass + gráficas animadas
**Va en:** Landing §9 Estadísticas (y gráficas simples de App › Mis cosechas).
| Archivo | Origen | Licencia |
|---|---|---|
| mu-number-ticker | https://magicui.design/r/number-ticker.json | MIT (Magic UI) |
| sh-chart, sh-chart-area-default, sh-chart-bar-default, sh-chart-radial-text, sh-card | https://ui.shadcn.com/r/styles/new-york-v4/<nombre>.json | MIT (shadcn/ui) |
| mu-magic-card | https://magicui.design/r/magic-card.json | MIT |
| uiverse-bociKond_perfect-bear-45.html (tarjeta glass) | https://github.com/uiverse-io/galaxy | MIT (Uiverse.io) |

**Adaptar (no instalar recharts ni motion: PC y teléfonos de bajos recursos):**
- De `sh-chart-bar-default` y `sh-chart-area-default` tomar SOLO la estructura (card › header con título + descripción › gráfica › footer con fuente) y los datos como array. Dibujar las barras con `<div>` y `transform: scaleY()` y el área con un `<svg><path>` animando `stroke-dashoffset`. Disparo: `IntersectionObserver` (umbral 0.35), una sola vez.
- De `mu-number-ticker` tomar la lógica (de 0 al valor, `Intl.NumberFormat('es-GT')`), reescrita con `requestAnimationFrame`, 1200 ms, `easeOutCubic`. Respetar `prefers-reduced-motion` (valor final directo).
- Glass: de la tarjeta Uiverse tomar `backdrop-filter: blur(14px)` + borde 1px translúcido. Valores en `tokens.md › Landing glass`. Fallback sólido si no hay `backdrop-filter` (`@supports`).
