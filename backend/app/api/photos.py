from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from app.core.security import get_current_user
from app.services.storage_service import storage_service
import uuid

router = APIRouter(prefix="/photos", tags=["photos"])


@router.post("/upload")
async def upload_photo(
    file: UploadFile = File(...),
    folder: str | None = Query(default="nagaraudit/uploads"),
    current_user: dict = Depends(get_current_user),
):
    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty file uploaded")

    public_id = uuid.uuid4().hex
    result = storage_service.upload_file_with_metadata(
        file_bytes=contents,
        destination_blob_name=public_id,
        content_type=file.content_type or "image/jpeg",
        folder=folder,
    )
    return result


@router.post("/upload-url")
async def get_upload_url(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    file_name = body.get("file_name", f"{uuid.uuid4().hex}.jpg")
    folder = body.get("folder", "nagaraudit/temp")
    public_id = f"{uuid.uuid4().hex}_{file_name}"
    upload_data = storage_service.get_upload_signature(public_id=public_id, folder=folder)
    return upload_data


@router.get("/{public_id:path}/view-url")
async def get_view_url(
    public_id: str,
    width: int | None = Query(default=None, ge=1, le=4096),
    height: int | None = Query(default=None, ge=1, le=4096),
    current_user: dict = Depends(get_current_user),
):
    url = storage_service.get_image_url(public_id, width=width, height=height)
    return {"view_url": url, "public_id": public_id}


@router.delete("/{public_id:path}")
async def delete_photo(
    public_id: str,
    current_user: dict = Depends(get_current_user),
):
    deleted = storage_service.delete_file(public_id)
    if not deleted:
        raise HTTPException(status_code=400, detail="Failed to delete image")
    return {"deleted": True, "public_id": public_id}
