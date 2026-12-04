import hashlib
from datetime import datetime, timezone
from app.core.logging import logger
from app.core.config import settings


class AuditLogger:
    @staticmethod
    def log_action(
        user_id: str,
        action: str,
        resource_type: str,
        resource_id: str,
        details: dict = None,
        ip_address: str = None,
    ):
        log_entry = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "user_id": user_id,
            "action": action,
            "resource_type": resource_type,
            "resource_id": resource_id,
            "details": details or {},
            "ip_address": ip_address,
        }
        logger.info(f"AUDIT: {hashlib.sha256(str(log_entry).encode()).hexdigest()[:16]} | {action} | {resource_type}:{resource_id} | user:{user_id}")


def generate_audit_id() -> str:
    return hashlib.sha256(
        f"{datetime.now(timezone.utc).isoformat()}".encode()
    ).hexdigest()[:24]