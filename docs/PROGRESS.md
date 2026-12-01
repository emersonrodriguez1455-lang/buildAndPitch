# Progreso — AgroAlerta AI

Actualizado tras el rediseño y el ConvNeXt en el teléfono.

## Hecho
- Landing y app rehechas con fotos reales (cereza, roya, mano, cafetal, pergamino) y dirección de Fellow: bloque cereza + foto. Nota 9.1. Lighthouse móvil 97 / 100 / 100 / 100, LCP 2.5 s.
- ConvNeXt-Small int8 en el teléfono: `web/public/models/convnext-small-int8.onnx`, 48 MB. No hay fp32.
- Al abrir, el teléfono elige completo o ligero (memoria, núcleos, WebGPU, un banco corto). El tamaño se muestra antes de bajar. En Ajustes: «Modelo: completo / ligero».
- Con señal, el servidor sigue siendo la segunda opinión.
- El modelo ligero (~5 MB) **no está**. Si el teléfono es justo, la foto espera al servidor. Pasos de Colab en `docs/model-report.md`.

## Notas
- Refero de pago está vencido. No se pagó. Las referencias están en `docs/design/refs/`.
- No se midió exactitud en campo. La exportación solo se comprobó con un tensor al azar (mismo argmax).
- No hay deploy. Vercel sigue sin sesión. Railway gastaría crédito.

## Puntajes
| Fase | Nota | Estado |
|---|---|---|
| Rediseño | 9.1 | visto en 360 y 1366 |
| Modelo en el teléfono | 9.0 | completo listo; ligero ausente a propósito |
| Landing rendimiento | 9.7 | Lighthouse 97 |
| Deploy | — | sin sesión / sin gastar |
