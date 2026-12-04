from fastapi import APIRouter, Depends, HTTPException, status, Request
from app.core.security import get_current_user
from app.services.storage_service import storage_service
from app.core.logging import logger
import uuid
from datetime import timedelta

router = APIRouter(prefix="/photos", tags=["photos"])


@router.post("/upload-url")
async def get_upload_url(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    file_name = body.get("file_name", f"upload/{uuid.uuid4().hex}.jpg")
    content_type = body.get("content_type", "image/jpeg")

    blob_name = f"temp/{uuid.uuid4().hex}/{file_name}"
    url = storage_service.get_signed_url(blob_name, expiration_minutes=30)
    return {"upload_url": url, "blob_name": blob_name, "gcs_path": f"gs://{storage_service.bucket.name}/{blob_name}"}


@router.get("/{blob_name:path}/view-url")
async def get_view_url(
    blob_name: str,
    current_user: dict = Depends(get_current_user),
):
    url = storage_service.get_signed_url(blob_name, expiration_minutes=60)
    return {"view_url": url}