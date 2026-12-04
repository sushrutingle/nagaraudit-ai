import os
from datetime import datetime, timezone
from google.cloud import firestore
from google.cloud import storage
from app.core.logging import logger


def backup_firestore(backup_bucket: str, collection_names: list = None):
    if collection_names is None:
        collection_names = [
            "complaints", "work_orders", "excavation_permits",
            "contractors", "users", "audit_reports", "audit_logs",
        ]

    db = firestore.Client()
    storage_client = storage.Client()
    bucket = storage_client.bucket(backup_bucket)

    timestamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    backup_prefix = f"firestore-backups/{timestamp}"

    for collection_name in collection_names:
        logger.info(f"Backing up collection: {collection_name}")
        docs = db.collection(collection_name).stream()
        blob_name = f"{backup_prefix}/{collection_name}.json"
        blob = bucket.blob(blob_name)

        data = []
        for doc in docs:
            doc_data = doc.to_dict()
            doc_data["_id"] = doc.id
            data.append(doc_data)

        import json
        blob.upload_from_string(json.dumps(data, indent=2, default=str))
        logger.info(f"Backed up {len(data)} documents to {blob_name}")

    logger.info("Firestore backup completed")


if __name__ == "__main__":
    backup_bucket = os.environ.get("BACKUP_BUCKET", "nagaraudit-backups")
    backup_firestore(backup_bucket)