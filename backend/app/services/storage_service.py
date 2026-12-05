import io
import os
import time
import cloudinary
import cloudinary.api
import cloudinary.uploader
import cloudinary.utils
from app.core.config import settings
from app.core.logging import logger
from app.utils.image_processor import preprocess_image, validate_image


class StorageService:
    """Image storage and retrieval service backed by Cloudinary."""

    def __init__(self):
        cloudinary.config(
            cloud_name=settings.CLOUDINARY_CLOUD_NAME,
            api_key=settings.CLOUDINARY_API_KEY,
            api_secret=settings.CLOUDINARY_API_SECRET,
            secure=True,
        )

    @staticmethod
    def _normalize_public_id(public_id: str) -> str:
        cleaned = public_id.lstrip("/")
        stem, ext = os.path.splitext(cleaned)
        if ext.lower() in {".jpg", ".jpeg", ".png", ".webp", ".gif", ".bmp"}:
            return stem
        return cleaned

    @staticmethod
    def is_http_url(value: str) -> bool:
        return isinstance(value, str) and value.startswith(("http://", "https://"))

    def upload_file_with_metadata(
        self,
        file_bytes: bytes,
        destination_blob_name: str,
        content_type: str = "image/jpeg",
        folder: str | None = None,
    ) -> dict:
        upload_bytes = file_bytes
        if validate_image(file_bytes):
            upload_bytes = preprocess_image(file_bytes)

        public_id = self._normalize_public_id(destination_blob_name)
        upload_options = {
            "public_id": public_id,
            "resource_type": "image",
            "overwrite": True,
        }
        if folder:
            upload_options["folder"] = folder.strip("/")

        result = cloudinary.uploader.upload(io.BytesIO(upload_bytes), **upload_options)
        logger.info(f"Uploaded image to Cloudinary public_id={result.get('public_id')}")
        return {
            "photo_url": result["secure_url"],
            "public_id": result["public_id"],
            "width": result.get("width"),
            "height": result.get("height"),
            "format": result.get("format"),
        }

    def upload_file(
        self,
        file_bytes: bytes,
        destination_blob_name: str,
        content_type: str = "image/jpeg",
        folder: str | None = None,
    ) -> str:
        result = self.upload_file_with_metadata(
            file_bytes=file_bytes,
            destination_blob_name=destination_blob_name,
            content_type=content_type,
            folder=folder,
        )
        return result["photo_url"]

    def get_image_url(
        self,
        public_id_or_url: str,
        width: int | None = None,
        height: int | None = None,
        crop: str | None = None,
    ) -> str:
        if self.is_http_url(public_id_or_url):
            return public_id_or_url

        public_id = self._normalize_public_id(public_id_or_url)
        options = {"secure": True, "resource_type": "image"}
        if width:
            options["width"] = width
        if height:
            options["height"] = height
        if crop:
            options["crop"] = crop

        url, _ = cloudinary.utils.cloudinary_url(public_id, **options)
        return url

    def get_signed_url(self, blob_name: str, expiration_minutes: int = 60) -> str:
        if self.is_http_url(blob_name):
            return blob_name
        public_id = self._normalize_public_id(blob_name)
        url, _ = cloudinary.utils.cloudinary_url(
            public_id,
            sign_url=True,
            secure=True,
            resource_type="image",
        )
        return url

    def get_upload_signature(self, public_id: str, folder: str | None = None) -> dict:
        normalized_id = self._normalize_public_id(public_id)
        timestamp = int(time.time())
        params_to_sign = {
            "public_id": normalized_id,
            "timestamp": timestamp,
        }
        if folder:
            params_to_sign["folder"] = folder.strip("/")

        signature = cloudinary.utils.api_sign_request(
            params_to_sign,
            settings.CLOUDINARY_API_SECRET,
        )
        return {
            "upload_url": f"https://api.cloudinary.com/v1_1/{settings.CLOUDINARY_CLOUD_NAME}/image/upload",
            "public_id": normalized_id,
            "timestamp": timestamp,
            "signature": signature,
        }

    def delete_file(self, blob_name: str) -> bool:
        public_id = self._normalize_public_id(blob_name)
        result = cloudinary.uploader.destroy(public_id, resource_type="image")
        return result.get("result") in ("ok", "not found")

    def ping(self) -> bool:
        result = cloudinary.api.ping()
        return result.get("status") == "ok"


storage_service = StorageService()
