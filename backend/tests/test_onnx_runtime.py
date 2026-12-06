"""La 2ª opinión corre con onnxruntime, sin PyTorch. Usa un ONNX de juguete (no es el modelo real)."""
from __future__ import annotations

import io
import sys
from pathlib import Path

import pytest
from PIL import Image

from app.config import Settings
from app.services.model_service import ModelService, model_service, preprocess_for_onnx

TINY = Path(__file__).parent / "fixtures" / "tiny7.onnx"


def _jpeg(color, size=(320, 200)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color=color).save(buf, format="JPEG")
    return buf.getvalue()


def test_preprocess_matches_app_shape():
    arr = preprocess_for_onnx(Image.new("RGB", (640, 360), (255, 0, 0)))
    assert arr.shape == (1, 3, 224, 224)
    assert arr.dtype.name == "float32"
    # rojo puro normalizado con media/desv ImageNet
    assert abs(float(arr[0, 0, 0, 0]) - (1 - 0.485) / 0.229) < 1e-3


def test_onnx_service_loads_without_torch(tmp_path, monkeypatch):
    monkeypatch.setitem(sys.modules, "torch", None)  # si algo intentara importar torch, falla
    service = ModelService(Settings(model_onnx_path=str(TINY), upload_dir=str(tmp_path)))
    service.load()
    assert service.is_loaded, service.last_error
    assert service.status()["runtime"] == "onnxruntime"
    path = tmp_path / "rojo.jpg"
    path.write_bytes(_jpeg((230, 20, 20)))
    result = service._predict_sync(path)
    assert result.predicted_class == "Rust"
    assert 0 < result.confidence <= 1
    assert len(result.alternatives) == 3


def test_missing_onnx_reports_error_not_fake(tmp_path, monkeypatch):
    monkeypatch.setitem(sys.modules, "timm", None)
    service = ModelService(Settings(model_onnx_path=str(tmp_path / "no.onnx"), upload_dir=str(tmp_path)))
    service.load()
    assert service.is_loaded is False
    assert service.last_error


def test_diagnose_endpoint_with_onnx(client, monkeypatch):
    real = ModelService(Settings(model_onnx_path=str(TINY)))
    real.load()
    monkeypatch.setattr(model_service, "_model", real._model)
    monkeypatch.setattr(model_service, "_transform", real._transform)
    monkeypatch.setattr(model_service, "_labels", real._labels)
    monkeypatch.setattr(model_service, "_runtime", "onnxruntime")
    monkeypatch.setattr(model_service, "_loaded", True)
    res = client.post("/api/diagnose", files={"image": ("hoja.jpg", _jpeg((20, 200, 20)), "image/jpeg")})
    assert res.status_code == 200, res.text
    body = res.json()
    assert body["predicted_class"] == "Healthy"
    assert body["stored"] is False
    latest = client.get("/api/model/latest").json()
    assert latest["server_second_opinion"] == {"available": True, "runtime": "onnxruntime"}


@pytest.mark.parametrize("missing", ["torch", "timm"])
def test_api_imports_without_heavy_libs(monkeypatch, missing):
    monkeypatch.setitem(sys.modules, missing, None)
    import importlib

    import app.main

    importlib.reload(app.main)
