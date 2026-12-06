# 07 · Controles estilo Open2 para la app
**Va en:** toda la App.
| Archivo | Origen | Licencia |
|---|---|---|
| open2-css-extracto.css | CSS público de producción de https://app.open2.io (eyebrow, filas, agenda, filtros/píldoras, chips, pasos, botones) | © Open2, solo estudio: medir y reimplementar, no pegar |
| sh-tabs (control segmentado) | shadcn/ui | MIT |
| sh-progress (barra fina "PASO 01 / 03") | shadcn/ui | MIT |
| sh-radio-group (tarjetas de opción con check) | shadcn/ui | MIT |
| sh-badge (chip) | shadcn/ui | MIT |
| co-comp-513, 518 (steppers horizontales) | coss.com/origin | MIT |
| Capturas de Open2 que mandó Emerson | las tiene el agente principal (archivos privados del chat; no están en el repo) | — |
**Medidas reales leídas de Open2:** eyebrow `font-size .8125rem; font-weight 600; letter-spacing .16em; uppercase; color ink-subtle`; filtro/píldora `min-height 2.75rem; border 1px; padding .25rem .75rem`; pasos `grid-template-columns 2rem 1fr; padding 1rem 0; border-bottom 1px`; easing `cubic-bezier(.16,1,.3,1)`, 160/200/280 ms. Radix no está instalado: reimplementar tabs/radio/progress con HTML nativo (`role="tablist"`, `<input type=radio>`, `<progress>` o div) manteniendo las clases y la accesibilidad de shadcn.
