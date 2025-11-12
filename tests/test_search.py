# tests/test_search.py
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_search_ok():
    resp = client.get("/search", params={"q": "fastapi"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["ok"] is True
    assert data["service"] == "ai-search"
    assert "results" in data

def test_search_requires_query():
    resp = client.get("/search")
    assert resp.status_code == 422  # missing required query param
