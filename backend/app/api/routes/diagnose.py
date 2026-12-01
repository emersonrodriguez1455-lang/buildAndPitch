"""Segunda opinión. No guarda fincas ni fotos de la persona."""

from __future__ import annotations

from fastapi import APIRouter, File, HTTPException, UploadFile, status

from app.config import get_settings
from app.services.care_service import build_care_plan
from app.services.image_service import ImageService
from app.services.model_service import model_service

router = APIRouter(tags=["diagnose"])


@router.post("/diagnose")
async def diagnose(image: UploadFile = File(...)) -> dict:
    settings = get_settings()
    images = ImageService(settings)
    stored_name, _, path = await images.validate_and_store(image)
    try:
        if not model_service.is_loaded:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="La segunda opinión no está lista. La foto debe quedar en el teléfono.",
            )
        result = await model_service.predict(path)
    finally:
        images.delete_image(stored_name)

    care = build_care_plan(result.predicted_class, result.confidence)
    return {
        "predicted_class": result.predicted_class,
        "predicted_class_label": result.predicted_class_label,
        "confidence": result.confidence,
        "is_healthy": result.is_healthy,
        "care_plan": care,
        "model_name": result.model_name,
        "model_version": result.model_version,
        "stored": False,
    }
