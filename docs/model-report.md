# Informe del modelo

## En el teléfono
- **Completo:** ConvNeXt-Small (`ixrbhii/coffee-disease-convnext`) exportado a ONNX y cuantizado en int8 dinámico.
  - Archivo: `web/public/models/convnext-small-int8.onnx`
  - Peso: 50 223 438 bytes (unos 48 MB).
  - Entrada: NCHW 1×3×224×224, media ImageNet `[0.485, 0.456, 0.406]`, desviación `[0.229, 0.224, 0.225]`, recorte central.
  - Clases, en orden: Berry Blotch, Cercospora Brown Eye Spot, Healthy, Leaf Miner, Phoma, Red Spider Mite, Rust.
  - No se publica el fp32 (el ONNX sin cuantizar pesaba 198 MB y se borró).
  - Comprobación de exportación, no de exactitud: un tensor al azar dio el mismo argmax en PyTorch y en el ONNX int8. La diferencia máxima de logits fue 0.09. No es una prueba de campo.
- **Ligero:** MobileNetV3-Large destilado del ConvNeXt, pesos int8, 4,4 MB (`web/public/models/mobilenetv3-large-w8.onnx`). Números reales y límites en `research/MODELO-LIVIANO.md`. Si no está bajado, la foto queda en cola para el servidor.
- El runtime (`onnxruntime-web`) y el modelo se cargan solo en `/app`.

## Cómo elige el teléfono
Se mira `navigator.deviceMemory`, `hardwareConcurrency`, si hay WebGPU y un banco corto de raíces sobre un arreglo. Queda guardado en Ajustes.
- Unos 8 GB o más, o unos 4 GB con banco rápido: modelo completo.
- 2 GB o menos, o banco lento: ligero.
En Ajustes se puede pasar a mano a «Completo · 48 MB» o «Ligero · 5 MB». El tamaño se muestra antes de bajar. La bajada va a Cache Storage (`agroalerta-models-v1`).

`deviceMemory` viene en potencias de dos. Un teléfono de 6 GB suele reportar 4. Por eso el banco decide en ese escalón. Un Redmi 15C con buena cifra entra al completo; la inferencia ahí se espera en unos 2–4 s. No se cronometró en ese aparato.

Si la carga se cae o se queda sin memoria, la foto queda en espera.

## Segunda opinión
Con señal, siempre se llama a `POST /api/diagnose` (ConvNeXt del servidor). Si el teléfono ya dio una clase, la del servidor se muestra aparte. Si el teléfono no pudo, la del servidor es la que queda. Si el servidor no tiene el modelo, responde 503 y no se inventa nada.

Los autores reportan 94.7 % y macro-F1 0.809 en 506 fotos propias. AgroAlerta no lo reprodujo. Cercospora, en esa tabla, recall 0.091.

## Colab para el modelo ligero (no corrido)
1. Partir de las mismas 7 clases y de un set con licencia (LeafNet es CC-BY-4.0). No usar datos de Legumex.
2. Destilar ConvNeXt-Atto o Femto desde el ConvNeXt-Small, 224 px.
3. Exportar ONNX y cuantizar a int8 dinámico. Meta: unos 5 MB.
4. Medir contra el ConvNeXt-Small en el mismo set. Si se publica, decir la diferencia por clase. Si no llega, no se publica.
5. Dejar el archivo en `web/public/models/convnext-atto-int8.onnx`.

Hasta ese archivo, el modo ligero no baja nada: la foto espera al servidor.
