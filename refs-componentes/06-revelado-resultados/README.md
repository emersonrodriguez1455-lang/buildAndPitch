# 06 · Revelado progresivo del resultado
**Va en:** App › Resultado; Landing §8 demo de la app.
| Archivo | Origen | Licencia |
|---|---|---|
| mu-blur-fade | https://magicui.design/r/blur-fade.json | MIT |
| mu-animated-list | https://magicui.design/r/animated-list.json | MIT |
| mu-animated-circular-progress-bar | https://magicui.design/r/animated-circular-progress-bar.json | MIT (sin dependencias, SVG + CSS) |
**Adaptar:** de `BlurFade` los valores (offset 6 px, blur 6 px → 0, 0.4 s, delay por índice 0.04 s → aquí 120 ms) en CSS keyframes, sin `motion`. De `AnimatedList` la idea de ir agregando ítems uno a uno (aquí: consejos, cada 160 ms). `animated-circular-progress-bar` se usa TAL CUAL (no depende de nada) para el % de confianza, con colores de tokens.
