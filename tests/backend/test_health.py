from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_health():
    assert client.get("/health").json()["status"] == "ok"


def test_dashboard():
    data = client.get("/api/dashboard").json()
    assert "zones" in data
    assert "kpis" in data
