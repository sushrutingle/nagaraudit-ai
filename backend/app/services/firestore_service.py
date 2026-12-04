import hashlib
from datetime import datetime, timezone
from app.core.database import db
from app.models.firestore import ComplaintModel, WorkOrderModel, ExcavationPermitModel, ContractorModel, AuditLogModel
from app.core.logging import logger
from app.core.audit import AuditLogger


class FirestoreService:
    @staticmethod
    def create_document(collection: str, doc_id: str, data: dict) -> dict:
        doc_ref = db.collection(collection).document(doc_id)
        doc_ref.set(data)
        logger.info(f"Created document {collection}/{doc_id}")
        return data

    @staticmethod
    def get_document(collection: str, doc_id: str) -> dict | None:
        doc = db.collection(collection).document(doc_id).get()
        if doc.exists:
            return doc.to_dict()
        return None

    @staticmethod
    def update_document(collection: str, doc_id: str, data: dict) -> dict:
        doc_ref = db.collection(collection).document(doc_id)
        data["updated_at"] = datetime.now(timezone.utc)
        doc_ref.update(data)
        logger.info(f"Updated document {collection}/{doc_id}")
        return data

    @staticmethod
    def delete_document(collection: str, doc_id: str) -> bool:
        db.collection(collection).document(doc_id).delete()
        logger.info(f"Deleted document {collection}/{doc_id}")
        return True

    @staticmethod
    def query_collection(collection: str, filters: list = None, order_by: str = None, limit: int = None) -> list:
        query = db.collection(collection)
        if filters:
            for field, op, value in filters:
                query = query.where(field, op, value)
        if order_by:
            query = query.order_by(order_by)
        if limit:
            query = query.limit(limit)
        return [doc.to_dict() for doc in query.stream()]

    @staticmethod
    def log_audit(user_id: str, action: str, resource_type: str, resource_id: str, details: dict = None, ip_address: str = None):
        log_id = hashlib.sha256(
            f"{datetime.now(timezone.utc).isoformat()}{action}{resource_id}".encode()
        ).hexdigest()[:24]
        log_data = AuditLogModel.to_dict(log_id, {
            "timestamp": datetime.now(timezone.utc),
            "user_id": user_id,
            "action": action,
            "resource_type": resource_type,
            "resource_id": resource_id,
            "details": details or {},
            "ip_address": ip_address,
        })
        FirestoreService.create_document("audit_logs", log_id, log_data)
        AuditLogger.log_action(user_id, action, resource_type, resource_id, details, ip_address)