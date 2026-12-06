"""Ubicación opcional por foto: guardar con y sin ubicación, validar y listar por finca/parcela."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient

from app.services.location_service import parse_location
from app.services.model_service import PredictionAlternative, PredictionResult, model_service


def _fake_prediction(class_name: str = "Rust", label: str = "Roya") -> PredictionResult:
    return PredictionResult(
        predicted_class=class_name,
        predicted_class_label=label,
        confidence=0.9,
        alternatives=[PredictionAlternative(class_name=class_name, label=label, confidence=0.9)],
        recommendation="Revisá la parcela.",
        description="prueba",
        is_healthy=class_name == "Healthy",
        model_name="falso",
        model_version="test",
    )


@pytest.fixture()
def fake_model(monkeypatch):
    """Modelo falso SOLO para pruebas: no hay inferencia real, solo prueba el guardado."""
    state = {"next": ("Rust", "Roya")}

    async def _ready() -> bool:
        return True

    async def _predict(_path):
        return _fake_prediction(*state["next"])

    monkeypatch.setattr(model_service, "_loaded", True)
    monkeypatch.setattr(model_service, "ensure_loaded", _ready)
    monkeypatch.setattr(model_service, "predict", _predict)
    return state


def _farm_and_plots(client: TestClient):
    # Datos inventados de demo.
    farm = client.post(
        "/api/farms",
        json={"name": "Finca El Mirador (demo)", "department": "Chimaltenango", "municipality": "San Martín Jilotepeque",
              "location": "Aldea ficticia", "area_hectares": 3, "description": None},
    ).json()
    plot_a = client.post("/api/plots", json={"farm_id": farm["id"], "name": "Lote La Loma", "coffee_variety": "Caturra",
                                             "area_hectares": 1, "altitude": 1700, "observations": None}).json()
    plot_b = client.post("/api/plots", json={"farm_id": farm["id"], "name": "Lote El Bajo", "coffee_variety": "Bourbon",
                                             "area_hectares": 1, "altitude": 1500, "observations": None}).json()
    return farm, plot_a, plot_b


def _post(client, farm, plot, img, **extra):
    data = {"farm_id": str(farm["id"]), "plot_id": str(plot["id"])}
    data.update({k: str(v) for k, v in extra.items()})
    return client.post("/api/diagnosis", data=data, files={"image": ("hoja.jpg", img, "image/jpeg")})


def test_parse_location_rules():
    assert parse_location(None, None, None, None).has_point is False
    loc = parse_location(14.6611119, -90.8191234, 12.345, None)
    assert (loc.lat, loc.lon, loc.accuracy_m) == (14.661112, -90.819123, 12.3)
    naive = parse_location(None, None, None, datetime(2026, 12, 1, 8, 0))
    assert naive.captured_at.tzinfo is not None
    for args in [(14.6, None, None, None), (None, -90.8, None, None), (91, 0, None, None), (0, 181, None, None),
                 (None, None, 5, None), (14.6, -90.8, -1, None)]:
        with pytest.raises(Exception):
            parse_location(*args)
    with pytest.raises(Exception):
        parse_location(None, None, None, datetime.now(timezone.utc) + timedelta(days=3))


def test_diagnosis_saves_without_location(client, sample_image_bytes, fake_model):
    farm, plot, _ = _farm_and_plots(client)
    res = _post(client, farm, plot, sample_image_bytes)
    assert res.status_code == 201, res.text
    body = res.json()
    assert body["has_location"] is False
    assert body["lat"] is None and body["lon"] is None and body["captured_at"] is None


def test_diagnosis_saves_with_location(client, sample_image_bytes, fake_model):
    farm, plot, _ = _farm_and_plots(client)
    res = _post(client, farm, plot, sample_image_bytes, lat=14.6611, lon=-90.8191, accuracy_m=8.5,
                captured_at="2026-12-05T09:30:00-06:00")
    assert res.status_code == 201, res.text
    body = res.json()
    assert body["has_location"] is True
    assert body["lat"] == 14.6611 and body["lon"] == -90.8191 and body["accuracy_m"] == 8.5
    assert body["captured_at"].startswith("2026-12-05")

    detail = client.get(f"/api/diagnosis/{body['id']}").json()
    assert detail["lat"] == 14.6611


def test_invalid_location_rejected_before_saving(client, sample_image_bytes, fake_model):
    farm, plot, _ = _farm_and_plots(client)
    res = _post(client, farm, plot, sample_image_bytes, lat=14.66)
    assert res.status_code == 422
    assert client.get("/api/diagnosis").json()["total"] == 0


def test_follow_up_keeps_its_own_location(client, sample_image_bytes, fake_model):
    farm, plot, _ = _farm_and_plots(client)
    first = _post(client, farm, plot, sample_image_bytes, lat=14.66, lon=-90.81).json()
    res = client.post(
        f"/api/diagnosis/{first['id']}/follow-up",
        data={"lat": "14.67", "lon": "-90.82", "accuracy_m": "20"},
        files={"image": ("hoja.jpg", sample_image_bytes, "image/jpeg")},
    )
    assert res.status_code == 201, res.text
    assert res.json()["lat"] == 14.67 and res.json()["parent_diagnosis_id"] == first["id"]


def test_locations_by_farm_and_plot(client, sample_image_bytes, fake_model):
    farm, plot_a, plot_b = _farm_and_plots(client)
    _post(client, farm, plot_a, sample_image_bytes, lat=14.66, lon=-90.81, accuracy_m=10)
    fake_model["next"] = ("Healthy", "Sana")
    _post(client, farm, plot_a, sample_image_bytes, lat=14.661, lon=-90.811)
    _post(client, farm, plot_b, sample_image_bytes)  # sin ubicación

    all_points = client.get("/api/diagnosis/locations", params={"farm_id": farm["id"]}).json()
    assert all_points["total"] == 2
    assert all_points["without_location"] == 1
    assert {p["plot_name"] for p in all_points["items"]} == {"Lote La Loma"}

    problems = client.get("/api/diagnosis/locations", params={"farm_id": farm["id"], "only_problems": True}).json()
    assert problems["total"] == 1 and problems["items"][0]["predicted_class"] == "Rust"

    plot_b_points = client.get("/api/diagnosis/locations", params={"plot_id": plot_b["id"]}).json()
    assert plot_b_points == {"items": [], "total": 0, "without_location": 1}

    listed = client.get("/api/diagnosis", params={"plot_id": plot_a["id"], "has_location": True}).json()
    assert listed["total"] == 2
    listed = client.get("/api/diagnosis", params={"farm_id": farm["id"], "has_location": False}).json()
    assert listed["total"] == 1


def test_old_database_gets_location_columns(tmp_path, monkeypatch):
    """Una base vieja sin columnas de ubicación se migra sin perder filas."""
    import sqlite3

    from app.config import get_settings
    from app.database.session import init_db, reset_engine

    db_path = tmp_path / "vieja.db"
    con = sqlite3.connect(db_path)
    con.executescript(
        """
        CREATE TABLE farms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, department TEXT NOT NULL, municipality TEXT NOT NULL,
            location TEXT NOT NULL, area_hectares REAL NOT NULL, description TEXT, created_at DATETIME, updated_at DATETIME);
        CREATE TABLE plots (id INTEGER PRIMARY KEY, farm_id INTEGER, name TEXT NOT NULL, coffee_variety TEXT, area_hectares REAL,
            altitude REAL, observations TEXT, created_at DATETIME, updated_at DATETIME);
        CREATE TABLE diagnoses (id INTEGER PRIMARY KEY, farm_id INTEGER, plot_id INTEGER, image_path TEXT NOT NULL,
            original_filename TEXT NOT NULL, predicted_class TEXT NOT NULL, predicted_class_label TEXT NOT NULL,
            confidence REAL NOT NULL, alternatives_json TEXT NOT NULL, recommendation TEXT NOT NULL, observations TEXT,
            model_name TEXT NOT NULL, model_version TEXT NOT NULL, created_at DATETIME);
        INSERT INTO farms VALUES (1,'Finca vieja','Sacatepéquez','Ciudad Vieja','x',1,NULL,NULL,NULL);
        INSERT INTO plots VALUES (1,1,'Lote',NULL,NULL,NULL,NULL,NULL,NULL);
        INSERT INTO diagnoses VALUES (1,1,1,'a.jpg','a.jpg','Rust','Roya',0.8,'[]','r',NULL,'m','v','2026-11-01 10:00:00');
        """
    )
    con.commit()
    con.close()

    monkeypatch.setenv("DATABASE_URL", f"sqlite:///{db_path.as_posix()}")
    monkeypatch.setenv("UPLOAD_DIR", str(tmp_path / "up"))
    get_settings.cache_clear()
    reset_engine()
    init_db()
    reset_engine()
    get_settings.cache_clear()

    con = sqlite3.connect(db_path)
    cols = {row[1] for row in con.execute("PRAGMA table_info(diagnoses)")}
    assert {"lat", "lon", "accuracy_m", "captured_at", "root_diagnosis_id"} <= cols
    assert con.execute("SELECT count(*), max(lat) FROM diagnoses").fetchone() == (1, None)
    con.close()
