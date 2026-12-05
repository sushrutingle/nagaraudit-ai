import io
import os
import sys
from unittest.mock import AsyncMock, patch
import pytest
from PIL import Image
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
from app.services.metro_parking_service import MetroParkingService


def _make_jpeg_bytes(color=(90, 95, 100), size=(64, 64)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color=color).save(buf, format="JPEG")
    return buf.getvalue()


@pytest.fixture
def client():
    fresh_service = MetroParkingService()
    with patch("app.services.metro_parking_service.FirestoreService.query_collection", return_value=[]), \
         patch("app.services.metro_parking_service.FirestoreService.get_document", return_value=None), \
         patch("app.services.metro_parking_service.FirestoreService.create_document", side_effect=lambda c, d, data: data), \
         patch("app.services.metro_parking_service.FirestoreService.update_document", side_effect=lambda c, d, data: data), \
         patch("app.services.metro_parking_service.FirestoreService.log_audit"), \
         patch("app.api.metro.metro_parking_service", fresh_service), \
         patch("app.api.parking.metro_parking_service", fresh_service):
        fresh_service._seeded_firestore = True
        with TestClient(app) as c:
            yield c


def test_list_metro_stations_includes_required_pune_stations(client):
    resp = client.get("/metro/stations")
    assert resp.status_code == 200
    stations = resp.json()["stations"]
    names = {s["name"] for s in stations}
    expected = {
        "Vanaz",
        "Anand Nagar",
        "Ideal Colony",
        "Nal Stop",
        "Garware College",
        "Civil Court",
        "Ramwadi",
        "Swargate",
    }
    assert expected.issubset(names)
    vanaz = next(s for s in stations if s["name"] == "Vanaz")
    assert vanaz["data_source"] == "VERIFIED_STATION_COORDS"
    assert abs(vanaz["location"]["lat"] - 18.5071) < 0.01

    anand = next(s for s in stations if s["name"] == "Anand Nagar")
    assert anand["data_provenance"] == "NOT_VERIFIED"


def test_vanaz_passport_links_synthetic_demo_parking_cluster_and_audit(client):
    resp = client.get("/metro/stations/METRO-VANAZ")
    assert resp.status_code == 200
    data = resp.json()
    assert data["station"]["name"] == "Vanaz"
    assert data["profile"]["is_synthetic"] is True
    assert len(data["parking_locations"]) >= 1
    assert len(data["obstruction_reports"]) >= 2
    assert any(c["is_recurring"] for c in data["recurring_clusters"])
    assert any(r["report_id"] == "RPT-DEMO-METRO-001" for r in data["audit_reports"])


def test_parking_discovery_and_user_status_update(client):
    resp = client.get("/parking/locations?station_id=METRO-NAL-STOP")
    assert resp.status_code == 200
    locations = resp.json()["parking_locations"]
    assert len(locations) >= 1
    nal = locations[0]
    assert nal["capacity"] is None
    assert nal["fee_info"] is None

    upd = client.post(
        "/parking/status-updates",
        json={
            "parking_id": nal["parking_id"],
            "station_id": "METRO-NAL-STOP",
            "reported_status": "AVAILABLE",
            "note": "Two-wheeler spots open near staircase",
            "reported_by_name": "Test Passenger",
        },
    )
    assert upd.status_code == 200
    body = upd.json()
    assert body["report"]["verification_status"] == "USER_SUBMITTED"
    assert body["report"]["is_synthetic"] is False
    assert body["parking"]["availability_status"] == "AVAILABLE"
    assert body["parking"]["last_updated"] is not None


def test_obstruction_report_uses_cloudinary_and_gemini_without_declaring_illegality(client):
    img_bytes = _make_jpeg_bytes()
    fake_ai = {
        "issue_category": "FOOTPATH_OBSTRUCTION",
        "visible_observations": ["Two-wheeler parked on paved pedestrian walkway"],
        "visible_vehicles": ["two-wheeler"],
        "footpath_obstruction_visible": True,
        "pedestrian_access_blocked": True,
        "evidence_limitations": ["Single image cannot confirm parking duration or signage outside frame."],
        "recommended_human_review_status": "NEEDS_HUMAN_VERIFICATION",
        "structured_description_en": "Two-wheeler visible on pedestrian walkway outside Vanaz Gate B.",
        "structured_description_mr": "वनाझ गेट B बाहेरील पादचारी मार्गावर दुचाकी उभी असल्याचे दिसते.",
        "confidence": 0.91,
    }

    with patch("app.services.metro_parking_service.storage_service.upload_file", return_value="https://res.cloudinary.com/demo/image/upload/v1/obs_test.jpg") as mock_up, \
         patch("app.services.metro_parking_service.gemini_service.analyze_parking_obstruction", new=AsyncMock(return_value=fake_ai)):
        resp = client.post(
            "/parking/obstructions/report",
            data={
                "station_id": "METRO-VANAZ",
                "parking_id": "PARK-VANAZ-01",
                "address": "Vanaz Gate B Walkway",
                "description": "Bike blocking footpath ramp",
            },
            files={"file": ("obstruction.jpg", img_bytes, "image/jpeg")},
        )

    assert resp.status_code == 200
    assert mock_up.called
    report = resp.json()
    assert report["photo_urls"] == ["https://res.cloudinary.com/demo/image/upload/v1/obs_test.jpg"]
    assert report["ai_analysis"]["recommended_human_review_status"] == "NEEDS_HUMAN_VERIFICATION"
    assert report["human_review_status"] == "PENDING_HUMAN_REVIEW"
    assert report["linked_complaint_id"].startswith("PMC-GR-")
    assert report["is_synthetic"] is False
    assert report["data_provenance"] == "USER_SUBMITTED"

    # Officer human review + bilingual audit report generation
    fake_audit = {
        "summary_en": "Confirmed footpath obstruction near Vanaz Gate B.",
        "summary_mr": "वनाझ गेट B जवळील पादचारी मार्ग अडथळा निश्चित केला.",
        "findings": [{"finding_en": "Blocked tactile ramp", "finding_mr": "पादचारी रॅम्प अडवला", "severity": "HIGH"}],
        "recommendations": [{"en": "Install reflective bollards", "mr": "बोलार्ड्स बसवावेत"}],
    }
    with patch("app.services.metro_parking_service.gemini_service.generate_metro_audit_report", new=AsyncMock(return_value=fake_audit)):
        rev = client.post(
            f"/parking/obstructions/{report['report_id']}/review",
            json={"decision": "confirm", "remarks": "Verified in field", "generate_audit_report": True},
        )
    assert rev.status_code == 200
    rev_body = rev.json()
    assert rev_body["report"]["human_review_status"] == "CONFIRMED_BY_OFFICER"
    assert rev_body["audit_report"]["report_id"].startswith("RPT-METRO-")


def test_dashboard_overview_aggregates_metro_and_parking(client):
    resp = client.get("/metro/dashboard-overview")
    assert resp.status_code == 200
    body = resp.json()
    assert body["summary"]["total_stations"] >= 8
    assert body["summary"]["total_parking_bays"] >= 6
    assert len(body["station_trends"]) >= 8
    assert len(body["recurring_clusters"]) >= 1
    assert len(body["repair_history"]) >= 1
