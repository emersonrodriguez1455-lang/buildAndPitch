from __future__ import annotations

import asyncio
import logging
import threading
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from PIL import Image

from app.config import Settings, get_settings
from app.core.class_catalog import friendly_label, get_class_info, recommendation_for

logger = logging.getLogger(__name__)


@dataclass
class PredictionAlternative:
    class_name: str
    label: str
    confidence: float


@dataclass
class PredictionResult:
    predicted_class: str
    predicted_class_label: str
    confidence: float
    alternatives: list[PredictionAlternative]
    recommendation: str
    description: str
    is_healthy: bool
    model_name: str
    model_version: str


LABELS = [
    "Berry Blotch",
    "Cercospora Brown Eye Spot",
    "Healthy",
    "Leaf Miner",
    "Phoma",
    "Red Spider Mite",
    "Rust",
]
_MEAN = (0.485, 0.456, 0.406)
_STD = (0.229, 0.224, 0.225)


def preprocess_for_onnx(image: Image.Image):
    """Igual que la app (web/lib/model/run.ts): recorte central cuadrado, 224 px, media/desv ImageNet."""
    import numpy as np

    img = image.convert("RGB")
    w, h = img.size
    side = min(w, h)
    left, top = (w - side) // 2, (h - side) // 2
    img = img.crop((left, top, left + side, top + side)).resize((224, 224), Image.BILINEAR)
    arr = np.asarray(img, dtype=np.float32) / 255.0
    arr = (arr - np.array(_MEAN, dtype=np.float32)) / np.array(_STD, dtype=np.float32)
    return arr.transpose(2, 0, 1)[None, ...].astype(np.float32)


def resolve_onnx_file(settings: Settings) -> Path | None:
    """Devuelve el ONNX a usar. Si hay URL y no está en disco, lo baja una vez (y verifica sha256)."""
    import hashlib
    import urllib.request

    if settings.model_onnx_path:
        path = Path(settings.model_onnx_path)
        if path.is_file():
            return path
    if not settings.model_onnx_url:
        return None
    target = Path(settings.model_onnx_path or (Path(settings.upload_dir).parent / "data" / "second-opinion.onnx"))
    target.parent.mkdir(parents=True, exist_ok=True)
    if not target.is_file():
        tmp = target.with_suffix(".part")
        logger.info("Bajando modelo ONNX de %s", settings.model_onnx_url)
        urllib.request.urlretrieve(settings.model_onnx_url, tmp)  # noqa: S310 (URL de configuración)
        tmp.replace(target)
    if settings.model_onnx_sha256:
        digest = hashlib.sha256(target.read_bytes()).hexdigest()
        if digest != settings.model_onnx_sha256.lower():
            target.unlink(missing_ok=True)
            raise RuntimeError("El ONNX bajado no coincide con el sha256 configurado.")
    return target


class ModelService:
    """Clasificador de hojas de café. Prefiere ONNX (onnxruntime, sin PyTorch); si no, timm."""

    def __init__(self, settings: Settings | None = None):
        self.settings = settings or get_settings()
        self._model: Any = None
        self._transform: Any = None
        self._labels: list[str] = []
        self._device: str = "cpu"
        self._loaded = False
        self._loading = False
        self._error: str | None = None
        self._lock = threading.Lock()
        self._infer_lock = asyncio.Lock()
        self._runtime: str | None = None

    @property
    def is_loaded(self) -> bool:
        return self._loaded

    @property
    def is_loading(self) -> bool:
        return self._loading

    @property
    def last_error(self) -> str | None:
        return self._error

    @property
    def labels(self) -> list[str]:
        return list(self._labels)

    def status(self) -> dict[str, Any]:
        return {
            "loaded": self._loaded,
            "loading": self._loading,
            "available": self._loaded,
            "device": self._device if self._loaded else None,
            "runtime": self._runtime if self._loaded else None,
            "model_name": self.settings.model_name,
            "model_version": self.settings.model_version,
            "model_repo": self.settings.model_repo,
            "classes": self._labels,
            "error": self._error,
            "disclaimer": (
                "Clasificador experimental de imágenes completas. "
                "Las puntuaciones son confianza del modelo (softmax), no diagnósticos clínicos."
            ),
        }

    def reported_metrics(self) -> dict[str, Any]:
        """Metrics reported by the model authors on their held-out set.

        These are NOT independently verified by AgroAlerta AI.
        """
        return {
            "source": "Hugging Face model card: ixrbhii/coffee-disease-convnext",
            "verification_status": "reported_by_authors_not_independently_verified",
            "note": (
                "Los valores siguientes fueron publicados por los autores del modelo "
                "sobre 506 fotos de prueba del mismo origen de entrenamiento. "
                "Fotos de campo reales suelen puntuar más bajo. "
                "AgroAlerta AI no ha reproducido estas métricas en este MVP."
            ),
            "reported_test_accuracy": 0.947,
            "reported_macro_f1": 0.809,
            "reported_test_photos": 506,
            "class_metrics_reported": [
                {"class_name": "Berry Blotch", "recall": 0.923, "f1": 0.774, "test_photos": 13},
                {"class_name": "Cercospora Brown Eye Spot", "recall": 0.091, "f1": 0.167, "test_photos": 11},
                {"class_name": "Healthy", "recall": 0.993, "f1": 0.980, "test_photos": 150},
                {"class_name": "Leaf Miner", "recall": 1.000, "f1": 1.000, "test_photos": 65},
                {"class_name": "Phoma", "recall": 0.978, "f1": 0.978, "test_photos": 89},
                {"class_name": "Red Spider Mite", "recall": 0.929, "f1": 0.812, "test_photos": 28},
                {"class_name": "Rust", "recall": 0.927, "f1": 0.949, "test_photos": 150},
            ],
            "local_evaluation": {
                "status": "pending",
                "message": "Pendiente de evaluación reproducible con fotografías de Guatemala.",
            },
        }

    def load(self) -> None:
        with self._lock:
            if self._loaded or self._loading:
                return
            self._loading = True
            self._error = None

        try:
            onnx_file = resolve_onnx_file(self.settings)
            if onnx_file is not None:
                import onnxruntime as ort

                options = ort.SessionOptions()
                options.intra_op_num_threads = 2
                session = ort.InferenceSession(str(onnx_file), options, providers=["CPUExecutionProvider"])
                with self._lock:
                    self._model = session
                    self._transform = preprocess_for_onnx
                    self._labels = list(LABELS)
                    self._device = "cpu"
                    self._runtime = "onnxruntime"
                    self._loaded = True
                    self._loading = False
                    self._error = None
                logger.info("Modelo ONNX cargado: %s", onnx_file.name)
                return

            import timm
            import torch

            logger.info("Cargando modelo %s ...", self.settings.model_repo)
            model = timm.create_model(self.settings.model_repo, pretrained=True)
            model.eval()

            device = "cuda" if torch.cuda.is_available() else "cpu"
            model.to(device)

            cfg = timm.data.resolve_data_config({}, model=model)
            transform = timm.data.create_transform(**cfg)

            labels = list(model.pretrained_cfg.get("label_names") or [])
            if not labels:
                # Fallback only if hub config omits labels — documented real order from config.json
                labels = [
                    "Berry Blotch",
                    "Cercospora Brown Eye Spot",
                    "Healthy",
                    "Leaf Miner",
                    "Phoma",
                    "Red Spider Mite",
                    "Rust",
                ]
                logger.warning("label_names ausentes en pretrained_cfg; usando orden de config.json del repo.")

            with self._lock:
                self._model = model
                self._transform = transform
                self._labels = labels
                self._device = device
                self._runtime = "pytorch-timm"
                self._loaded = True
                self._loading = False
                self._error = None
            logger.info("Modelo cargado en %s con %s clases.", device, len(labels))
        except Exception as exc:  # noqa: BLE001
            logger.exception("Error al cargar el modelo")
            with self._lock:
                self._loaded = False
                self._loading = False
                self._error = str(exc)
                self._model = None
                self._transform = None

    async def ensure_loaded(self) -> bool:
        if self._loaded:
            return True
        if self._loading:
            while self._loading:
                await asyncio.sleep(0.2)
            return self._loaded
        await asyncio.to_thread(self.load)
        return self._loaded

    def _predict_sync(self, image_path: Path) -> PredictionResult:
        if not self._loaded or self._model is None or self._transform is None:
            raise RuntimeError("El modelo de inteligencia artificial no está disponible.")

        image = Image.open(image_path).convert("RGB")
        if self._runtime == "onnxruntime":
            import numpy as np

            feed = {self._model.get_inputs()[0].name: self._transform(image)}
            logits = self._model.run(None, feed)[0][0].astype(np.float64)
            exp = np.exp(logits - logits.max())
            probs = (exp / exp.sum()).tolist()
        else:
            import torch

            tensor = self._transform(image).unsqueeze(0).to(self._device)
            with torch.inference_mode():
                probs = torch.softmax(self._model(tensor), dim=-1)[0].tolist()
        ranked = sorted(range(len(probs)), key=lambda i: probs[i], reverse=True)

        alternatives: list[PredictionAlternative] = []
        for idx in ranked:
            class_name = self._labels[idx] if idx < len(self._labels) else f"class_{idx}"
            confidence = float(probs[idx])
            alternatives.append(
                PredictionAlternative(
                    class_name=class_name,
                    label=friendly_label(class_name),
                    confidence=confidence,
                )
            )

        top = alternatives[0]
        info = get_class_info(top.class_name)
        return PredictionResult(
            predicted_class=top.class_name,
            predicted_class_label=top.label,
            confidence=top.confidence,
            alternatives=alternatives[:3],
            recommendation=recommendation_for(top.class_name),
            description=info["description"],
            is_healthy=info["severity"] == "healthy",
            model_name=self.settings.model_name,
            model_version=self.settings.model_version,
        )

    async def predict(self, image_path: Path) -> PredictionResult:
        ready = await self.ensure_loaded()
        if not ready:
            raise RuntimeError(
                self._error
                or "El modelo de inteligencia artificial no está disponible en este momento."
            )
        async with self._infer_lock:
            return await asyncio.to_thread(self._predict_sync, image_path)


model_service = ModelService()
