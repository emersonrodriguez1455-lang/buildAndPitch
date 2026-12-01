# Informe del modelo — honesto

## Meta
Modelo en el teléfono ≤ 15 MB, ≤ 3 s en un teléfono barato, a unos 5 puntos de la exactitud de ConvNeXt.

## Qué se midió aquí
Nada de exactitud nueva. No hay GPU ni un set de hojas con licencia en esta máquina. No se inventan cifras.

ConvNeXt (`ixrbhii/coffee-disease-convnext`, CC-BY-4.0, crédito IXR) sigue siendo la **segunda opinión en el servidor**. La tarjeta del modelo dice 94.7 % y macro-F1 0.809 sobre 506 fotos del mismo origen. **AgroAlerta no lo reprodujo.** Cercospora sale mal en esa tabla (recall reportado 0.091). Fotos de campo suelen ir peor.

## Plan B (activo)
El teléfono **no** clasifica. Guarda la foto (`status: pendiente`) y, con señal, llama a `POST /api/diagnose`. Si el servidor no tiene el modelo, responde 503 y la foto sigue en espera. No hay diagnóstico ficticio.

## Cómo entrenar el modelo chico (Colab gratis, no corrido aquí)
1. Conseguir un set con licencia (LeafNet es CC-BY-4.0; citar). No usar datos de Legumex.
2. En Colab, GPU T4: fine-tune MobileNetV3-Small, 224 px, 7 clases, las mismas etiquetas del ConvNeXt.
3. Exportar ONNX y cuantizar a int8 (`onnxruntime.quantization`).
4. Medir exactitud en el mismo set de prueba que ConvNeXt, por clase. Si pierde más de ~5 puntos, no se publica.
5. Pesar el archivo (≤ 15 MB) y cronometrar en CPU limitada.
6. Poner el `.onnx` en el servidor y apuntar `/api/model/latest` (`url`, `sha256`).

Script de referencia: el servidor hoy carga PyTorch solo si `AUTO_LOAD_MODEL=true` y las librerías están instaladas. `requirements-slim.txt` no incluye PyTorch.
