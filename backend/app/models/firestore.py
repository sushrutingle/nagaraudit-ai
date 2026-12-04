from typing import Optional, List, Dict, Any
from datetime import datetime


class ComplaintModel:
    COLLECTION = "complaints"

    @staticmethod
    def to_dict(complaint_id: str, data: dict) -> dict:
        return {
            "complaint_id": complaint_id,
            "category": data.get("category"),
            "subcategory": data.get("subcategory"),
            "description": data.get("description"),
            "priority": data.get("priority", "MEDIUM"),
            "status": data.get("status", "OPEN"),
            "location": data.get("location", {}),
            "citizen": data.get("citizen", {}),
            "photos": data.get("photos", []),
            "assigned_department": data.get("assigned_department"),
            "assigned_officer_uid": data.get("assigned_officer_uid"),
            "sla_deadline": data.get("sla_deadline"),
            "is_duplicate": data.get("is_duplicate", False),
            "duplicate_of": data.get("duplicate_of"),
            "related_complaints": data.get("related_complaints", []),
            "related_work_ids": data.get("related_work_ids", []),
            "ai_classification": data.get("ai_classification"),
            "created_at": data.get("created_at", datetime.utcnow()),
            "updated_at": data.get("updated_at", datetime.utcnow()),
        }


class WorkOrderModel:
    COLLECTION = "work_orders"

    @staticmethod
    def to_dict(work_id: str, data: dict) -> dict:
        return {
            "work_id": work_id,
            "type": data.get("type"),
            "road_name": data.get("road_name"),
            "location": data.get("location", {}),
            "contractor_id": data.get("contractor_id"),
            "contractor_name": data.get("contractor_name"),
            "sanctioned_amount": data.get("sanctioned_amount"),
            "dates": data.get("dates", {}),
            "status": data.get("status", "PENDING"),
            "before_photos": data.get("before_photos", []),
            "after_photos": data.get("after_photos", []),
            "ai_verification": data.get("ai_verification"),
            "officer_review": data.get("officer_review"),
            "related_complaint_ids": data.get("related_complaint_ids", []),
            "created_at": data.get("created_at", datetime.utcnow()),
            "updated_at": data.get("updated_at", datetime.utcnow()),
        }


class ExcavationPermitModel:
    COLLECTION = "excavation_permits"

    @staticmethod
    def to_dict(permit_id: str, data: dict) -> dict:
        return {
            "permit_id": permit_id,
            "requesting_department": data.get("requesting_department"),
            "purpose": data.get("purpose"),
            "road_name": data.get("road_name"),
            "location": data.get("location", {}),
            "dates": data.get("dates", {}),
            "status": data.get("status", "SUBMITTED"),
            "conflicts": data.get("conflicts", []),
            "ai_analysis": data.get("ai_analysis"),
            "officer_decision": data.get("officer_decision"),
            "created_at": data.get("created_at", datetime.utcnow()),
        }


class ContractorModel:
    COLLECTION = "contractors"

    @staticmethod
    def to_dict(contractor_id: str, data: dict) -> dict:
        return {
            "contractor_id": contractor_id,
            "name": data.get("name"),
            "registration_no": data.get("registration_no"),
            "category": data.get("category"),
            "specialization": data.get("specialization", []),
            "contact_phone": data.get("contact_phone"),
            "performance": data.get("performance", {}),
            "active_warranties": data.get("active_warranties", []),
        }


class AuditLogModel:
    COLLECTION = "audit_logs"

    @staticmethod
    def to_dict(log_id: str, data: dict) -> dict:
        return {
            "log_id": log_id,
            "timestamp": data.get("timestamp", datetime.utcnow()),
            "user_id": data.get("user_id"),
            "action": data.get("action"),
            "resource_type": data.get("resource_type"),
            "resource_id": data.get("resource_id"),
            "details": data.get("details", {}),
            "ip_address": data.get("ip_address"),
        }