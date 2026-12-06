# Modelo liviano (destilación)

Scripts para crear el modelo chico del teléfono a partir del ConvNeXt-Small de la app.
Informe con los números reales: `research/MODELO-LIVIANO.md`.

## En la PC/servidor (CPU, sin GPU) — así se corrió en el box
```bash
python3 -m venv venv && . venv/bin/activate
pip install torch torchvision --index-url https://download.pytorch.org/whl/cpu
pip install timm onnx onnxruntime onnxscript pyarrow pillow numpy
mkdir -p data/jmuben data/rocole
for i in 0 1 2 3; do curl -L -o data/jmuben/$i.parquet \
  https://huggingface.co/datasets/Project-AgML/arabica_coffee_leaf_disease_classification/resolve/main/data/train-0000$i-of-00004.parquet; done
for i in 0 1; do curl -L -o data/rocole/$i.parquet \
  https://huggingface.co/datasets/Project-AgML/RoCoLe_disease_detection/resolve/main/data/train-0000$i-of-00002.parquet; done
python prepare_data.py --src data --out work
python distill.py --work work --teacher ../../web/public/models/convnext-small-int8.onnx \
  --student mobilenetv3_large_100 --epochs 8 --out out
```
Salida: `out/<alumno>-int8.onnx` y `out/metrics.json`.

## En Colab gratis (GPU T4)
1. Entorno de ejecución → GPU.
2. Subir `prepare_data.py`, `distill.py` y `convnext-small-int8.onnx` (o clonar el repo).
3. Correr las mismas celdas de arriba (sin el `--index-url` de CPU: Colab ya trae torch con CUDA).
   El maestro corre en CPU con onnxruntime (~15–25 min la primera vez; queda en caché `work/teacher_*.npy`);
   el alumno entrena en GPU. Con GPU se puede subir `--epochs 20` y usar más fotos por clase
   (editar `CAPS` en `prepare_data.py`).

## Publicar
Solo si `metrics.json` pasa la meta (≤ 15 MB, exactitud dentro de ~5 puntos del maestro en la prueba):
1. Copiar el int8 a `web/public/models/` con el nombre de `LITE_URL` (`web/lib/model/tier.ts`).
2. Poner bytes y sha256 reales en `backend/app/core/phone_models.py` (tier `lite`) y en `LITE_BYTES`.
3. Actualizar `research/MODELO-LIVIANO.md` con los números de esa corrida.

## Licencias
- Maestro: `ixrbhii/coffee-disease-convnext`, CC-BY-4.0 (crédito: "Multi-crop disease models, IXR (agritechixr)").
- JMuBEN/JMuBEN2 (Jepkoech et al., 2021) y RoCoLe (Parraga-Alava et al., 2019): CC-BY-4.0, vía Project-AgML.
- LeafNet ahora es acceso restringido y CC-BY-NC-4.0: no se usa.
- Pesos ImageNet del alumno: timm (Apache-2.0).
