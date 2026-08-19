from fastapi.testclient import TestClient

from backend.main import app

client = TestClient(app)


def test_advisory_payload():
    data = client.get("/api/advisory").json()
    assert "advisories" in data
    assert "confidence" in data
