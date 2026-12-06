# 10 · Botón Siguiente + stepper de onboarding
**Va en:** App › Bienvenida (3 pasos) y formularios de Finca/Parcela.
| Archivo | Origen | Licencia |
|---|---|---|
| co-stepper, co-comp-516, 517, 520, 521 (stepper con Anterior/Siguiente) | coss.com/origin | MIT |
| co-button | coss.com/origin | MIT |
| uiverse-vinodjangid07_lucky-bulldog-57.html (píldora oscura + círculo con flecha) | uiverse-io/galaxy | MIT |
| uiverse-catraco_friendly-snake-37.html, uiverse-vinodjangid07_new-emu-14.html (flecha que se desliza) | uiverse-io/galaxy | MIT |
**Adaptar:** lógica de `comp-520/521` (estado `currentStep`, Anterior deshabilitado en 1, Siguiente → "Empezar" en el último). Visual: botón Siguiente = píldora `--ink` 52 px de alto, texto blanco a la izquierda y círculo de 40 px a la derecha con flecha (lucky-bulldog); al presionar, la flecha se desliza 4 px (new-emu). Indicador = barra fina tipo Open2 "PASO 01 / 03".
