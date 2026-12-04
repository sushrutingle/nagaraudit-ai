from google.cloud import storage
from app.core.config import settings
from app.core.logging import logger
import uuid
from datetime import timedelta


class StorageService:
    def __init__(self):
        self.client = storage.Client()
        self.bucket = self.client.bucket(settings.GCS_BUCKET_NAME)

    def upload_file(self, file_bytes: bytes, destination_blob_name: str, content_type: str = "image/jpeg") -> str:
        blob = self.bucket.blob(destination_blob_name)
        blob.upload_from_string(file_bytes, content_type=content_type)
        return f"gs://{settings.GCS_BUCKET_NAME}/{destination_blob_name}"

    def get_signed_url(self, blob_name: str, expiration_minutes: int = 60) -> str:
        blob = self.bucket.blob(blob_name)
        url = blob.generate_signed_url(expiration=timedelta(minutes=expiration_minutes))
        return url

    def delete_file(self, blob_name: str) -> bool:
        blob = self.bucket.blob(blob_name)
        blob.delete()
        return True


storage_service = StorageService()