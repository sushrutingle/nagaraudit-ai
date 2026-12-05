import io
import os
import sys
from unittest.mock import AsyncMock, MagicMock, patch
import pytest
from PIL import Image
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.main import app
from app.core.security import get_current_user
from app.services.storage_service import storage_service
from app.services.gemini_service import gemini_service


def _make_jpeg_bytes(color=(120, 140, 160), size=(64, 64)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color=color).save(buf, format="JPEG")
    return buf.getvalue()


@pytest.fixture
def auth_client():
    fake_user = {"uid": "test-officer", "role": "ADMIN", "name": "Test Officer"}
    app.dependency_overrides[get_current_user] = lambda: fake_user
    # Override require_role dependencies via route dependency lookup or patch
    with TestClient(app) as client:
        yield client
    app.dependency_overrides.clear()


def test_storage_service_uses_cloudinary_not_gcs():
    assert not hasattr(storage_service, "bucket")
    assert "google.cloud.storage" not in sys.modules


def test_upload_file_with_metadata_uses_cloudinary():
    img_bytes = _make_jpeg_bytes()
    fake_upload_response = {
        "secure_url": "https://res.cloudinary.com/demo/image/upload/v1/nagaraudit/sample.jpg",
        "public_id": "nagaraudit/sample",
        "width": 64,
        "height": 64,
        "format": "jpg",
    }

    with patch("cloudinary.uploader.upload", return_value=fake_upload_response) as mock_upload:
        result = storage_service.upload_file_with_metadata(
            img_bytes,
            "sample.jpg",
            folder="nagaraudit",
        )

    assert mock_upload.called
    _, kwargs = mock_upload.call_args
    assert kwargs["public_id"] == "sample"
    assert kwargs["folder"] == "nagaraudit"
    assert kwargs["resource_type"] == "image"
    assert result["photo_url"] == fake_upload_response["secure_url"]
    assert result["public_id"] == "nagaraudit/sample"


def test_upload_signature_never_exposes_credentials():
    sig_data = storage_service.get_upload_signature("temp/photo.jpg", folder="nagaraudit/temp")
    assert sig_data["upload_url"].startswith("https://api.cloudinary.com/v1_1/")
    assert sig_data["public_id"] == "temp/photo"
    assert "signature" in sig_data
    assert "timestamp" in sig_data
    assert "api_key" not in sig_data
    assert "api_secret" not in sig_data


def test_photos_endpoints_use_cloudinary(auth_client):
    img_bytes = _make_jpeg_bytes()
    fake_upload_response = {
        "secure_url": "https://res.cloudinary.com/demo/image/upload/v1/nagaraudit/uploads/abc.jpg",
        "public_id": "nagaraudit/uploads/abc",
        "width": 64,
        "height": 64,
        "format": "jpg",
    }

    with patch("cloudinary.uploader.upload", return_value=fake_upload_response):
        resp = auth_client.post(
            "/photos/upload",
            files={"file": ("test.jpg", img_bytes, "image/jpeg")},
        )
    assert resp.status_code == 200
    body = resp.json()
    assert body["photo_url"] == fake_upload_response["secure_url"]
    assert body["public_id"] == "nagaraudit/uploads/abc"

    resp_sig = auth_client.post("/photos/upload-url", json={"file_name": "pothole.jpg"})
    assert resp_sig.status_code == 200
    sig_body = resp_sig.json()
    assert "gcs_path" not in sig_body
    assert "api.cloudinary.com" in sig_body["upload_url"]

    resp_view = auth_client.get("/photos/nagaraudit/uploads/abc/view-url?width=400")
    assert resp_view.status_code == 200
    assert "res.cloudinary.com" in resp_view.json()["view_url"]

    with patch("cloudinary.uploader.destroy", return_value={"result": "ok"}) as mock_destroy:
        resp_del = auth_client.delete("/photos/nagaraudit/uploads/abc")
    assert resp_del.status_code == 200
    assert resp_del.json()["deleted"] is True
    mock_destroy.assert_called_once()


def test_work_order_before_after_and_comparison(auth_client):
    before_bytes = _make_jpeg_bytes((200, 50, 50))
    after_bytes = _make_jpeg_bytes((50, 200, 50))
    work_doc = {
        "work_id": "PMC-RW-2026-0001",
        "type": "ROAD_POTHOLE",
        "road_name": "FC Road",
        "status": "PENDING",
        "before_photos": [],
        "after_photos": [],
        "ai_verification": None,
    }

    def fake_get_doc(collection, doc_id):
        if collection == "work_orders" and doc_id == "PMC-RW-2026-0001":
            return dict(work_doc)
        return None

    def fake_update_doc(collection, doc_id, updates):
        if collection == "work_orders" and doc_id == "PMC-RW-2026-0001":
            work_doc.update(updates)

    with patch("app.api.work_orders.FirestoreService.get_document", side_effect=fake_get_doc), \
         patch("app.api.work_orders.FirestoreService.update_document", side_effect=fake_update_doc), \
         patch("app.api.work_orders.FirestoreService.log_audit"):

        with patch("cloudinary.uploader.upload", return_value={
            "secure_url": "https://res.cloudinary.com/demo/image/upload/v1/before.jpg",
            "public_id": "before",
            "width": 64,
            "height": 64,
            "format": "jpg",
        }):
            r1 = auth_client.post(
                "/work-orders/PMC-RW-2026-0001/photos?photo_type=before",
                files={"file": ("before.jpg", before_bytes, "image/jpeg")},
            )
        assert r1.status_code == 200
        assert r1.json()["photo_type"] == "before"

        with patch("cloudinary.uploader.upload", return_value={
            "secure_url": "https://res.cloudinary.com/demo/image/upload/v1/after.jpg",
            "public_id": "after",
            "width": 64,
            "height": 64,
            "format": "jpg",
        }):
            r2 = auth_client.post(
                "/work-orders/PMC-RW-2026-0001/photos?photo_type=after",
                files={"file": ("after.jpg", after_bytes, "image/jpeg")},
            )
        assert r2.status_code == 200
        assert r2.json()["photo_type"] == "after"

        r_cmp = auth_client.get("/work-orders/PMC-RW-2026-0001/comparison")
        assert r_cmp.status_code == 200
        cmp_data = r_cmp.json()
        assert len(cmp_data["pairs"]) == 1
        assert cmp_data["pairs"][0]["before_url"].endswith("before.jpg")
        assert cmp_data["pairs"][0]["after_url"].endswith("after.jpg")


@pytest.mark.asyncio
async def test_gemini_fetches_cloudinary_images_for_verify_and_classify():
    img_bytes = _make_jpeg_bytes()
    mock_http_response = MagicMock()
    mock_http_response.content = img_bytes
    mock_http_response.headers = {"content-type": "image/jpeg"}
    mock_http_response.raise_for_status = MagicMock()

    mock_http_client = MagicMock()
    mock_http_client.__aenter__ = AsyncMock(return_value=mock_http_client)
    mock_http_client.__aexit__ = AsyncMock(return_value=None)
    mock_http_client.get = AsyncMock(return_value=mock_http_response)

    fake_verify_resp = MagicMock()
    fake_verify_resp.text = '{"damage_still_visible": false, "repair_quality": 5, "evidence_quality": 4, "findings": ["Clean asphalt patch"], "location_match": true, "confidence": 0.92}'

    fake_classify_resp = MagicMock()
    fake_classify_resp.text = '```json\n{"category": "ROAD_POTHOLE", "subcategory": "asphalt", "priority": "HIGH", "confidence": 0.95}\n```'

    with patch("app.services.gemini_service.httpx.AsyncClient", return_value=mock_http_client), \
         patch.object(gemini_service.client.models, "generate_content", side_effect=[fake_verify_resp, fake_classify_resp]) as mock_gen:

        verify_res = await gemini_service.verify_repair(
            "https://res.cloudinary.com/demo/image/upload/v1/before.jpg",
            "https://res.cloudinary.com/demo/image/upload/v1/after.jpg",
            {"type": "ROAD_POTHOLE", "road_name": "FC Road"},
        )
        assert verify_res["repair_quality"] == 5
        assert verify_res["damage_still_visible"] is False
        # Prompt + 2 multimodal image parts
        assert len(mock_gen.call_args_list[0].kwargs["contents"]) == 3

        classify_res = await gemini_service.classify_complaint(
            "Deep pothole near bus stop",
            photo_urls=["nagaraudit/complaints/pothole_1"],
        )
        assert classify_res["category"] == "ROAD_POTHOLE"
        assert classify_res["priority"] == "HIGH"
        # Prompt + 1 multimodal image part
        assert len(mock_gen.call_args_list[1].kwargs["contents"]) == 2


def test_analyze_complaint_photo_endpoint_identifies_pothole(auth_client):
    img_bytes = _make_jpeg_bytes((70, 70, 70))
    fake_ai = {
        "is_infrastructure_issue": True,
        "detected_category": "POTHOLE",
        "detected_label": "Road pothole",
        "matches_selected_category": True,
        "suggested_priority": "HIGH",
        "confidence": 0.94,
        "summary_en": "A deep pothole is visible on the asphalt road surface.",
        "summary_mr": "डांबरी रस्त्यावर मोठा खड्डा दिसत आहे.",
    }

    with patch("app.api.complaints.storage_service.upload_file", return_value="https://res.cloudinary.com/demo/image/upload/v1/pothole.jpg"), \
         patch("app.api.complaints.gemini_service.analyze_complaint_image", new=AsyncMock(return_value=fake_ai)):
        resp = auth_client.post(
            "/complaints/analyze-photo",
            files={"file": ("pothole.jpg", img_bytes, "image/jpeg")},
            data={"selected_category": "POTHOLE", "description": "Deep pothole"},
        )

    assert resp.status_code == 200
    body = resp.json()
    assert body["is_infrastructure_issue"] is True
    assert body["detected_category"] == "POTHOLE"
    assert body["matches_selected_category"] is True
    assert body["confidence"] == 0.94
    assert body["cloudinary_url"].endswith("pothole.jpg")

