# 04 · Botón que se llena de café
**Va en:** todos los CTA primarios de la landing ("Probar la app", "Escanear una hoja").
| Archivo | Origen | Licencia |
|---|---|---|
| uiverse-abuayaan01_tall-mayfly-66.html | https://github.com/uiverse-io/galaxy/blob/main/Buttons/abuayaan01_tall-mayfly-66.html | MIT |
**Adaptar:** técnica `.liquid` (capa absoluta abajo + dos óvalos `border-radius: 40–45%` girando = ola). Cambios: el líquido NO está lleno en reposo; `height: 0` → al hover/focus `height: 100%` en 600 ms `cubic-bezier(.16,1,.3,1)`; color `--cafe` con ola `--cafe-crema`; texto pasa de `--ink` a `#fff` (contraste ≥ 4.5:1 en ambos estados). Las olas solo animan mientras hay hover (`animation-play-state`). Sin JS. `prefers-reduced-motion`: relleno sin ola.
