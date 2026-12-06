# Modelo liviano para teléfonos de gama baja

Corrida del 6 dic 2026 en el box (CPU Intel Xeon de 8 núcleos, **sin GPU**). Este código se hizo con ayuda de IA.
Todos los números salen de `research/modelo-liviano-metrics.json` (la salida de la corrida), no de estimaciones.

## Resultado
| | Archivo | Tamaño | Exactitud en la prueba (1731 fotos) | Acuerdo con el ConvNeXt | Tiempo por foto, 1 hilo, ORT Python (box) | Tiempo por foto, 1 hilo, **onnxruntime-web WASM** (Node, box) |
|---|---|---|---|---|---|---|
| Maestro ConvNeXt-Small int8 (el "completo" actual) | `convnext-small-int8.onnx` | 50,2 MB | 97,8 % | — | 189,5 ms | 509 ms (mediana de 20) |
| Alumno MobileNetV3-Large fp32 | (no publicado) | 16,8 MB | 97,8 % | 97,7 % | 3,7 ms | — |
| Alumno int8 completo (pesos + activaciones) | (descartado) | 4,7 MB | 91,5 % | 91,7 % | 4,2 ms | — |
| **Alumno con pesos int8 (publicado)** | `web/public/models/mobilenetv3-large-w8.onnx` | **4,4 MB** (4 400 384 bytes) | **97,8 %** | **97,7 %** | 11,1 ms | **30 ms** (mediana de 20) |

- **Meta del plan:** ≤ 15 MB ✅ (4,4 MB); dentro de ~5 puntos del ConvNeXt ✅ (misma exactitud global en esta prueba);
  ≤ 3 s en gama baja: en WASM a 1 hilo tarda 30 ms en el box; con una CPU 6× más lenta serían unos 0,2 s.
  **No se cronometró en un teléfono real** (ni en el Redmi). Eso queda pendiente.
- En onnxruntime-web dio exactamente las mismas clases que en onnxruntime de Python (20 de 20 fotos de prueba mezcladas).
- El int8 "completo" se descartó: bajó 6,4 puntos (Cercospora 76 % de recall). MobileNetV3 usa hard-swish y bloques SE, que se cuantizan mal.
  Guardar solo los pesos en int8 (y hacer la cuenta en float) queda igual de chico y no pierde exactitud.

### Por clase (recall / F1, alumno publicado vs maestro)
| Clase | Fotos de prueba | Alumno | Maestro |
|---|---|---|---|
| Ojo pardo (Cercospora) | 300 | 1,000 / 1,000 | 1,000 / 1,000 |
| Sana | 411 | 0,988 / 0,978 | 0,985 / 0,982 |
| Minador | 300 | 1,000 / 1,000 | 1,000 / 1,000 |
| Phoma | 300 | 0,987 / 0,992 | 0,987 / 0,992 |
| **Ácaro rojo** | **27** | **0,593 / 0,582** | 0,926 / 0,641 |
| Roya | 393 | 0,954 / 0,962 | 0,934 / 0,963 |
| Manchas de baya (Berry Blotch) | **0** | sin medir | sin medir |

Por fuente: JMuBEN 99,7 % (alumno y maestro), RoCoLe 85,7 % (alumno y maestro).

## Lo que hay que decir con honestidad
1. **Ácaro rojo es el punto débil del alumno:** acierta 16 de 27 contra 25 de 27 del maestro. Hay pocas fotos (121 para entrenar).
2. **Manchas de baya no se pudo medir:** no hay fotos con licencia libre de esa clase. El alumno solo la aprendió de las "notas" del maestro.
3. **La prueba no es independiente para el maestro:** el ConvNeXt saca 100 % en Cercospora aquí, pero su propia ficha dice 9 %.
   Lo más probable es que JMuBEN esté dentro de LeafNet, con lo que el maestro ya vio fotos parecidas. Por eso estos números
   **sobreestiman** cómo le irá en una finca. Sirven para comparar alumno contra maestro, no para prometer exactitud en campo.
4. JMuBEN trae copias aumentadas de la misma foto. Se separó por el número de la foto original para que la prueba no tuviera casi
   duplicados del entrenamiento. Es una aproximación: los autores no documentan esos nombres.
5. Fotos de JMuBEN son de 128 px (Kenia) y RoCoLe es robusta (Ecuador). **Ninguna es de Guatemala.** Falta una prueba con fotos de aquí.
6. Exactitud y ubicación de lesiones: es un clasificador; **no marca dónde están las manchas**.

## Cómo se hizo
- **Datos (CC-BY-4.0, sin login):** JMuBEN/JMuBEN2 (Jepkoech et al., 2021) y RoCoLe (Parraga-Alava et al., 2019), vía Project-AgML en Hugging Face.
  LeafNet ya no sirve: ahora es de acceso restringido y CC-BY-NC-4.0.
  Entrenamiento 7089 fotos, validación 1240, prueba 1731 (hasta 1200/200/300 por clase de JMuBEN + todo RoCoLe), recorte central a 224 px igual que la app.
- **Destilación:** maestro = el mismo ONNX int8 de la app; alumno = `mobilenetv3_large_100` de timm con pesos ImageNet.
  Pérdida 0,7 × KD (T = 3) + 0,3 × entropía cruzada con peso por clase. 8 épocas, AdamW, OneCycle; ~13 min de entrenamiento en CPU
  (+ ~22 min para calcular los logits del maestro una vez). Se guardó la época con mejor validación.
- **Exportación:** ONNX opset 17 → pesos de Conv/Gemm a int8 por canal con `DequantizeLinear` (`scripts/model/weight_only_int8.py`).
- Scripts: `scripts/model/prepare_data.py`, `distill.py`, `weight_only_int8.py`. Instrucciones (incluye Colab gratis): `scripts/model/README.md`.

## Cómo lo usa la app
- `web/lib/model/tier.ts`: `suggestTier()` mira `navigator.deviceMemory`, núcleos, WebGPU y un banco corto. Teléfonos de 2 GB o lentos → "lite".
- `chooseRunner()`: "lite" con el modelo bajado → diagnostica en el teléfono; si el archivo no está o no se bajó → **la foto queda en cola**
  y se manda a la 2ª opinión del servidor con señal. Un teléfono "lite" nunca cae al de 50 MB por su cuenta.
- `/api/model/latest` publica los dos modelos con bytes y sha256 reales (`backend/app/core/phone_models.py`).
- Con señal, la 2ª opinión del servidor sigue siendo el ConvNeXt (si está configurado con `MODEL_ONNX_URL`), útil sobre todo para ácaro rojo.

## Siguiente paso recomendado
- Probarlo en el Redmi 15C (tiempo real y si la app no se traba).
- Juntar fotos de hojas de Guatemala, con permiso, para una prueba de verdad; y más fotos de ácaro rojo y manchas de baya.
- En Colab con GPU: más épocas y sobre-muestreo de ácaro rojo.
