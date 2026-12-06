"""Ubicación opcional por foto.

La ubicación solo llega si la persona aceptó compartirla en el teléfono. Si no viene, el
diagnóstico se guarda igual. Se valida que lat y lon vengan juntas y en rango.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException, status


@dataclass
class PhotoLocation:
    lat: float | None = None
    lon: float | None = None
    accuracy_m: float | None = None
    captured_at: datetime | None = None

    @property
    def has_point(self) -> bool:
        return self.lat is not None and self.lon is not None


def _bad(detail: str) -> HTTPException:
    return HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail=detail)


def parse_location(
    lat: float | None,
    lon: float | None,
    accuracy_m: float | None,
    captured_at: datetime | None,
    *,
    now: datetime | None = None,
) -> PhotoLocation:
    if (lat is None) != (lon is None):
        raise _bad("La ubicación necesita latitud y longitud juntas.")
    if lat is not None and not -90 <= lat <= 90:
        raise _bad("Latitud fuera de rango.")
    if lon is not None and not -180 <= lon <= 180:
        raise _bad("Longitud fuera de rango.")
    if accuracy_m is not None:
        if lat is None:
            raise _bad("La precisión solo tiene sentido con una ubicación.")
        if accuracy_m < 0 or accuracy_m > 100_000:
            raise _bad("Precisión fuera de rango.")
    if captured_at is not None:
        if captured_at.tzinfo is None:
            captured_at = captured_at.replace(tzinfo=timezone.utc)
        current = now or datetime.now(timezone.utc)
        # margen para relojes de teléfono adelantados
        if captured_at > current + timedelta(days=1):
            raise _bad("La fecha de la foto está en el futuro.")
    return PhotoLocation(
        lat=round(lat, 6) if lat is not None else None,
        lon=round(lon, 6) if lon is not None else None,
        accuracy_m=round(accuracy_m, 1) if accuracy_m is not None else None,
        captured_at=captured_at,
    )
