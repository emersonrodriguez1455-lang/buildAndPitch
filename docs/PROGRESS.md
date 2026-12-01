# Progreso — AgroAlerta AI

Actualizado tras la ronda del director.

## Hecho
- Home con un solo botón grande, bienvenida de una pregunta por pantalla, visor con marco de hoja, revisión sobre la foto y tarjeta de resultado con semáforo propio (no el cereza de la marca).
- Landing: «Probar gratis», mockups y fotos de hojas con crédito. Hero cereza + foto, igual.
- ConvNeXt int8 de 48 MB sigue en el teléfono. El ligero no está. Con señal, el servidor es la segunda opinión.

## Notas
| Pieza | Nota |
|---|---|
| App, ronda 3 | 9.0 |
| Landing, ronda 3 | 9.1 |
| Lighthouse móvil | 97, LCP 2.6 s |

Capturas: `docs/qa/round3/`.

## Siguiente
- Bajar el modelo en un teléfono real y cronometrar.
- El archivo ligero, si se entrena: `web/public/models/convnext-atto-int8.onnx`.
- Vercel sigue sin sesión. Railway no se desplegó para no gastar crédito.
