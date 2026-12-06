# 09 · Grano de café que se llena (carga)
**Va en:** App › Analizando (pantalla de carga) y botón Escanear al tocar.
| Archivo | Origen | Licencia |
|---|---|---|
| uiverse-abuayaan01_tall-mayfly-66.html | uiverse-io/galaxy | MIT (técnica de ola) |
| ../06-revelado-resultados/mu-animated-circular-progress-bar | Magic UI | MIT |
**Adaptar:** SVG del grano (contorno + surco central en S) usado como `clipPath`; dentro, un `<rect>` cuyo `y` baja de 100% a 0% por FASES (no lineal): 0→30% "Subiendo la foto", 30→70% "Revisando la hoja", 70→100% "Preparando consejos". La superficie del líquido es la ola de Uiverse (óvalo girando) recortada por el grano. Al 100%: el relleno pasa de `--cafe` a `--cereza` en 400 ms (madura a rojo) + leve escala 1→1.06→1. Detalle exacto en SPEC-R4 §A3. Esta pieza es de **pulido manual** (Kimi solo deja el componente vacío con sus props).
