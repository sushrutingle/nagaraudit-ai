from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_endpoint():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert "status" in data
    assert "dependencies" in data


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["message"] == "NagarAudit AI API"


def test_create_complaint_unauthenticated():
    response = client.post("/api/v1/complaints", json={
        "category": "ROAD_POTHOLE",
        "description": "Test pothole",
        "location": {"lat": 18.5134, "lng": 73.8407},
    })
    assert response.status_code == 401


def test_list_complaints_pagination():
    response = client.get("/api/v1/complaints?limit=10&offset=0")
    assert response.status_code in (200, 401)


def test_dashboard_stats():
    response = client.get("/api/v1/dashboard/stats")
    assert response.status_code in (200, 401)