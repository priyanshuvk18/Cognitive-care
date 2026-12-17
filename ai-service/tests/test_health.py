from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert "message" in response.json()


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200

    data = response.json()

    assert data["status"] == "UP"
    assert data["service"] == "Cognitive Care AI Service"
    assert data["version"] == "1.0.0"


def test_openapi_endpoint():
    response = client.get("/openapi.json")
    assert response.status_code == 200
    assert "/health" in response.json()["paths"]
