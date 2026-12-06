"""Modelos que la app puede bajar al teléfono (servidos como archivos estáticos por la web).

Los números salen de los archivos reales (bytes y sha256 medidos con sha256sum).
Las métricas del modelo liviano están en research/MODELO-LIVIANO.md; aquí no se repiten.
"""
from __future__ import annotations

PHONE_MODELS: list[dict] = [
    {
        "tier": "full",
        "name": "ConvNeXt-Small int8",
        "version": "convnext_small-int8-2026.12",
        "url": "/models/convnext-small-int8.onnx",
        "bytes": 50223438,
        "sha256": "89675df0fb9b38560b88771ca6d1b6be442d79a27dcedae25d2b01305b08dfe6",
        "classes": 7,
        "input": [1, 3, 224, 224],
    },
    {
        "tier": "lite",
        "name": "MobileNetV3-Large destilado (pesos int8)",
        "version": "mnv3l-kd-w8-2026.12",
        "url": "/models/mobilenetv3-large-w8.onnx",
        "bytes": 4400384,
        "sha256": "bc3e2ade9e3cebaf91934986fc32144133dfc48d7ffba8e1465cb5cbe3058de2",
        "classes": 7,
        "input": [1, 3, 224, 224],
    },
]


def by_tier(tier: str) -> dict | None:
    return next((m for m in PHONE_MODELS if m["tier"] == tier), None)
