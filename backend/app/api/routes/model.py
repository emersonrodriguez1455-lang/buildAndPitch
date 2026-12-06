from fastapi import APIRouter

from app.core.class_catalog import CLASS_CATALOG, get_class_info
from app.core.phone_models import PHONE_MODELS, by_tier
from app.services.model_service import model_service

router = APIRouter(prefix="/model", tags=["model"])


@router.get("/status")
def model_status() -> dict:
    return model_service.status()


@router.get("/classes")
def model_classes() -> dict:
    labels = model_service.labels
    if not labels:
        labels = list(CLASS_CATALOG.keys())
    return {
        "source": "model.pretrained_cfg.label_names when loaded; otherwise catalog from model config.json",
        "loaded": model_service.is_loaded,
        "classes": [
            {
                "class_name": name,
                "label_es": get_class_info(name)["label_es"],
                "description": get_class_info(name)["description"],
                "severity": get_class_info(name)["severity"],
            }
            for name in labels
        ],
    }


@router.get("/metrics")
def model_metrics() -> dict:
    return model_service.reported_metrics()


@router.get("/latest")
def model_latest() -> dict:
    """Qué modelo bajar al teléfono (versión, URL, hash) y si hay 2ª opinión en el servidor."""
    status_payload = model_service.status()
    full = by_tier("full")
    lite = by_tier("lite")
    return {
        "version": full["version"] if full else None,
        "url": full["url"] if full else None,
        "sha256": full["sha256"] if full else None,
        "bytes": full["bytes"] if full else None,
        "on_device_model": bool(PHONE_MODELS),
        "phone_models": PHONE_MODELS,
        "lite_available": lite is not None,
        "server_second_opinion": {
            "available": status_payload["available"],
            "runtime": status_payload.get("runtime") or "unavailable",
        },
        # compatibilidad con la versión anterior del endpoint
        "available": status_payload["available"],
        "runtime": status_payload.get("runtime") or "unavailable",
        "note": (
            "El teléfono baja el modelo y diagnostica sin internet. "
            + ("Hay modelo liviano para teléfonos con poca memoria. " if lite else
               "Todavía no hay modelo liviano: en teléfonos con poca memoria la foto se guarda y se manda al servidor con señal. ")
            + "La segunda opinión del servidor solo responde si tiene un modelo cargado; si no, 503 y no se inventa nada."
        ),
    }
