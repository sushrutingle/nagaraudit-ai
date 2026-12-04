import json
import uuid
from datetime import datetime, timezone
from app.core.database import db
from app.core.logging import logger


def import_digit_complaints(digit_data_path: str):
    logger.info(f"Importing DIGIT data from {digit_data_path}")
    with open(digit_data_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    batch = db.batch()
    count = 0
    for item in data:
        doc_id = f"DIGIT-{item.get('complaintNumber', uuid.uuid4().hex[:8])}"
        doc = {
            "complaint_id": doc_id,
            "category": item.get("complaintType", "OTHER"),
            "description": item.get("description", ""),
            "status": item.get("status", "OPEN"),
            "location": item.get("location", {}),
            "citizen": item.get("citizen", {}),
            "source": "DIGIT",
            "created_at": datetime.now(timezone.utc),
            "updated_at": datetime.now(timezone.utc),
        }
        batch.set(db.collection("complaints").document(doc_id), doc)
        count += 1
        if count % 500 == 0:
            batch.commit()
            batch = db.batch()

    batch.commit()
    logger.info(f"Imported {count} DIGIT complaints")


if __name__ == "__main__":
    import sys
    if len(sys.argv) < 2:
        print("Usage: python etl-digit.py <path-to-digit-json>")
        sys.exit(1)
    import_digit_complaints(sys.argv[1])