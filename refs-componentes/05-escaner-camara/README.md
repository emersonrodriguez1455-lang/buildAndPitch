# 05 · Escáner / cámara
**Va en:** App › Escanear (visor y botón) y App › Analizando.
| Archivo | Origen | Licencia |
|---|---|---|
| html5-qrcode--visor-esquinas.ts | https://github.com/mebjas/html5-qrcode (src/html5-qrcode.ts, `possiblyInsertShadingElement` + `insertShaderBorders`) | Apache-2.0 |
| uiverse-andrew-demchenk0_white-bear-69.html (botón "Take a photo" con ícono de cámara) | uiverse-io/galaxy | MIT |
| uiverse-hnguyentrung20_slimy-dingo-46.html (botón con estados antes/escaneando/listo + barra) | uiverse-io/galaxy | MIT |
| mu-border-beam | https://magicui.design/r/border-beam.json | MIT |
| Referencias visuales (capturas, no código) | `docs/design/refs-refero/01-05` (Locket, Daze, Lovi, Picocam) y `docs/design/refs-director/13-16, 24` (PlantNet, PictureThis, Seek) | solo estudio |
**Adaptar:**
- Visor: de html5-qrcode tomar la idea exacta: sombreado alrededor del cuadro + 4 esquinas en L (en el original: brazo 40 px, grosor 5 px; en AgroAlerta: brazo 32 px, grosor 4 px, radio 6 px, ver SPEC §A2). Reimplementar en CSS puro (`box-shadow: 0 0 0 100vmax rgb(0 0 0/.45)` sobre el cuadro, esquinas con 4 `<span>`).
- Línea de escaneo: gradiente horizontal que baja (Lovi/Picocam), `transform: translateY`, 1.6 s, `infinite alternate` solo durante "Analizando".
- Botón de cámara: estructura de andrew-demchenk0 (ícono + label, gap 8 px), pero obturador redondo de 76 px como Locket/Daze. Sin el parpadeo.
- Estados del botón (hnguyentrung20): reposo → analizando (barra fina que avanza) → listo. Usar para el botón "Analizar foto" de la galería.
- border-beam: NO (efecto IA genérica). Descartado.
