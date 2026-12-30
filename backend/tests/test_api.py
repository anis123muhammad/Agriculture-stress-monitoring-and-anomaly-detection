import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.db.session import Base, get_db
from app.db import models  # noqa: F401 - registers all six tables


@pytest.fixture()
def client(tmp_path, monkeypatch):
    test_engine = create_engine(
        "sqlite://",
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    TestingSession = sessionmaker(bind=test_engine, autoflush=False, autocommit=False)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSession()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    from app.core.config import settings
    monkeypatch.setattr(settings, "local_storage_dir", tmp_path / "storage")
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=test_engine)


def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_create_and_list_field(client):
    payload = {
        "field_name": "Demo Wheat Plot",
        "crop_type": "wheat",
        "latitude": 31.42,
        "longitude": 73.08,
        "area_hectares": 2.5,
    }
    created = client.post("/api/v1/fields", json=payload)
    assert created.status_code == 201
    field_id = created.json()["id"]
    listed = client.get("/api/v1/fields")
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert client.get(f"/api/v1/fields/{field_id}").status_code == 200


def test_invalid_coordinates_rejected(client):
    response = client.post("/api/v1/fields", json={
        "field_name": "Bad plot", "crop_type": "wheat",
        "latitude": 150, "longitude": 73,
    })
    assert response.status_code == 422


def test_predictions_disabled_in_phase_one(client):
    response = client.post("/api/v1/predictions")
    assert response.status_code == 501


def test_models_empty_initially(client):
    response = client.get("/api/v1/models")
    assert response.status_code == 200
    assert response.json()["models"] == []


def test_csv_upload_validation_and_storage(client):
    field = client.post("/api/v1/fields", json={
        "field_name": "CSV Plot", "crop_type": "wheat",
        "latitude": 31.42, "longitude": 73.08,
    }).json()
    csv_content = b"Date,SM%,AirT,RH%,NDVI,NDMI\n2026-01-05,28.5,21.5,62,0.61,0.28\n"
    response = client.post(
        "/api/v1/csv-uploads",
        data={"field_id": field["id"]},
        files={"file": ("observations.csv", csv_content, "text/csv")},
    )
    assert response.status_code == 201, response.text
    assert response.json()["valid_rows"] == 1


def test_image_upload_metadata_and_file_retrieval(client):
    image_bytes = b"fake-image-content-for-api-test"
    uploaded = client.post(
        "/api/v1/assets",
        files={"file": ("field-photo.jpg", image_bytes, "image/jpeg")},
        data={"image_type": "field"},
    )
    assert uploaded.status_code == 201, uploaded.text
    asset = uploaded.json()
    assert asset["file_name"] == "field-photo.jpg"
    assert asset["file_size_bytes"] == len(image_bytes)

    downloaded = client.get(f"/api/v1/assets/{asset['id']}/file")
    assert downloaded.status_code == 200
    assert downloaded.content == image_bytes

    history = client.get("/api/v1/assets")
    assert history.status_code == 200
    assert len(history.json()) == 1


def test_csv_upload_history_endpoint(client):
    csv_content = b"Date,SM%\n2026-01-05,28.5\n"
    uploaded = client.post(
        "/api/v1/csv-uploads",
        files={"file": ("observations.csv", csv_content, "text/csv")},
    )
    assert uploaded.status_code == 201, uploaded.text
    history = client.get("/api/v1/csv-uploads")
    assert history.status_code == 200
    assert len(history.json()) == 1
