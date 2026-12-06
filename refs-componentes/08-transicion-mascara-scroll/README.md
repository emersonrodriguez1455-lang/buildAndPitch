# 08 · Transiciones de imagen por máscara al hacer scroll (tipo Deskathon)
**Va en:** entre todas las secciones con foto de la landing.
| Archivo | Origen | Licencia |
|---|---|---|
| mdn-animation-timeline-view.md, mdn-scroll-driven-animations.md | https://github.com/mdn/content | prosa CC-BY-SA 2.5, ejemplos de código CC0 |
| mu-scroll-progress, mu-text-reveal | Magic UI | MIT |
**Adaptar:** `clip-path: inset(...)` o `mask-image: linear-gradient` animado con `animation-timeline: view(); animation-range: entry 0% cover 40%`. Envolver en `@supports (animation-timeline: view())`; si no hay soporte (Firefox/Safari viejos) → imagen visible sin animación (nunca oculta). `text-reveal` (palabras que se aclaran al bajar) solo para la frase de §4 "Detectar a tiempo puede salvar tu cosecha", hecho con la misma técnica CSS. scroll-progress: barra de 2 px arriba, opcional.
