# 03 · Cómo funciona (pasos)
**Va en:** Landing §5 Cómo funciona.
| Archivo | Origen | Licencia |
|---|---|---|
| co-stepper (primitiva) | https://coss.com/origin/r/stepper.json | MIT (Origin UI / coss.com) |
| co-comp-522, 526 (vertical), 527 (vertical + botones) | https://coss.com/origin/r/comp-5xx.json | MIT |
| Aceternity Timeline / Sticky Scroll Reveal (NO copiado) | https://ui.aceternity.com/components/timeline · /sticky-scroll-reveal | Licencia Aceternity: uso en producto final sí, redistribuir el código no → no se guarda en este repo público |
**Adaptar:** stepper vertical de `comp-526` (indicador circular + línea entre pasos + título + descripción). En escritorio, a la derecha una foto sticky que cambia por paso (idea de Sticky Scroll Reveal, reimplementada con `position: sticky` + `IntersectionObserver`, sin `motion`). La línea se rellena al bajar con `animation-timeline: view()` (ver 08) y fallback estático.
