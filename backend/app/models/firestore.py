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
            "station_id": data.get("station_id"),
            "parking_id": data.get("parking_id"),
            "is_synthetic": data.get("is_synthetic", False),
            "data_provenance": data.get("data_provenance", "USER_SUBMITTED"),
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


class MetroStationModel:
    COLLECTION = "metro_stations"

    @staticmethod
    def to_dict(station_id: str, data: dict) -> dict:
        return {
            "station_id": station_id,
            "name": data.get("name"),
            "name_mr": data.get("name_mr"),
            "line": data.get("line"),
            "location": data.get("location", {}),
            "nearby_access_roads": data.get("nearby_access_roads", []),
            "data_source": data.get("data_source", "VERIFIED_STATION_COORDS"),
            "is_synthetic": data.get("is_synthetic", False),
            "updated_at": data.get("updated_at", datetime.utcnow()),
        }


class StationInfraProfileModel:
    COLLECTION = "station_infra_profiles"

    @staticmethod
    def to_dict(station_id: str, data: dict) -> dict:
        return {
            "profile_id": station_id,
            "station_id": station_id,
            "footpath_condition": data.get("footpath_condition", {}),
            "potholes_and_roads": data.get("potholes_and_roads", {}),
            "waterlogging_drainage": data.get("waterlogging_drainage", {}),
            "pedestrian_crossings": data.get("pedestrian_crossings", {}),
            "accessibility_barriers": data.get("accessibility_barriers", {}),
            "encroachments_blocked_access": data.get("encroachments_blocked_access", {}),
            "parking_summary": data.get("parking_summary", {}),
            "counts": data.get("counts", {"open": 0, "resolved": 0, "verification_pending": 0}),
            "linked_complaint_ids": data.get("linked_complaint_ids", []),
            "linked_work_order_ids": data.get("linked_work_order_ids", []),
            "linked_audit_report_ids": data.get("linked_audit_report_ids", []),
            "ai_summary_en": data.get("ai_summary_en"),
            "ai_summary_mr": data.get("ai_summary_mr"),
            "data_provenance": data.get("data_provenance", "NOT_VERIFIED"),
            "is_synthetic": data.get("is_synthetic", False),
            "updated_at": data.get("updated_at", datetime.utcnow()),
        }


class ParkingLocationModel:
    COLLECTION = "parking_locations"

    @staticmethod
    def to_dict(parking_id: str, data: dict) -> dict:
        return {
            "parking_id": parking_id,
            "station_id": data.get("station_id"),
            "name": data.get("name"),
            "name_mr": data.get("name_mr"),
            "parking_type": data.get("parking_type", "mixed"),
            "location": data.get("location", {}),
            "capacity": data.get("capacity"),
            "fee_info": data.get("fee_info"),
            "availability_status": data.get("availability_status", "UNKNOWN"),
            "last_updated": data.get("last_updated"),
            "last_updated_by": data.get("last_updated_by"),
            "is_verified_source": data.get("is_verified_source", False),
            "is_synthetic": data.get("is_synthetic", False),
            "data_provenance": data.get("data_provenance", "SYNTHETIC_DEMO"),
            "notes": data.get("notes"),
        }


class ParkingStatusReportModel:
    COLLECTION = "parking_status_reports"

    @staticmethod
    def to_dict(status_report_id: str, data: dict) -> dict:
        return {
            "status_report_id": status_report_id,
            "parking_id": data.get("parking_id"),
            "station_id": data.get("station_id"),
            "reported_status": data.get("reported_status", "UNKNOWN"),
            "reported_by_uid": data.get("reported_by_uid"),
            "reported_by_name": data.get("reported_by_name", "Passenger"),
            "note": data.get("note"),
            "verification_status": data.get("verification_status", "USER_SUBMITTED"),
            "is_synthetic": data.get("is_synthetic", False),
            "created_at": data.get("created_at", datetime.utcnow()),
        }


class ParkingObstructionReportModel:
    COLLECTION = "parking_obstruction_reports"

    @staticmethod
    def to_dict(report_id: str, data: dict) -> dict:
        return {
            "report_id": report_id,
            "station_id": data.get("station_id"),
            "parking_id": data.get("parking_id"),
            "location": data.get("location", {}),
            "description": data.get("description", ""),
            "photo_urls": data.get("photo_urls", []),
            "ai_analysis": data.get("ai_analysis"),
            "human_review_status": data.get("human_review_status", "PENDING_HUMAN_REVIEW"),
            "reviewed_by": data.get("reviewed_by"),
            "reviewed_at": data.get("reviewed_at"),
            "review_remarks": data.get("review_remarks"),
            "linked_complaint_id": data.get("linked_complaint_id"),
            "linked_audit_report_id": data.get("linked_audit_report_id"),
            "cluster_key": data.get("cluster_key"),
            "is_synthetic": data.get("is_synthetic", False),
            "data_provenance": data.get("data_provenance", "USER_SUBMITTED"),
            "created_at": data.get("created_at", datetime.utcnow()),
            "updated_at": data.get("updated_at", datetime.utcnow()),
        }