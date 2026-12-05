from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum


class ComplaintCategory(str, Enum):
    ROAD_POTHOLE = "ROAD_POTHOLE"
    ROAD_DAMAGE = "ROAD_DAMAGE"
    DRAINAGE_BLOCKED = "DRAINAGE_BLOCKED"
    STREETLIGHT_BROKEN = "STREETLIGHT_BROKEN"
    FOOTPATH_DAMAGED = "FOOTPATH_DAMAGED"
    GARBAGE_MISSED = "GARBAGE_MISSED"
    ILLEGAL_DUMPING = "ILLEGAL_DUMPING"
    OTHER = "OTHER"


class ComplaintPriority(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class ComplaintStatus(str, Enum):
    OPEN = "OPEN"
    ASSIGNED = "ASSIGNED"
    IN_PROGRESS = "IN_PROGRESS"
    WORK_COMPLETED = "WORK_COMPLETED"
    VERIFIED = "VERIFIED"
    CLOSED = "CLOSED"


class WorkOrderStatus(str, Enum):
    PENDING = "PENDING"
    ASSIGNED = "ASSIGNED"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    FLAGGED = "FLAGGED"
    REJECTED = "REJECTED"


class PermitStatus(str, Enum):
    SUBMITTED = "SUBMITTED"
    CONFLICT_CHECK = "CONFLICT_CHECK"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class UserRole(str, Enum):
    ADMIN = "ADMIN"
    DEPARTMENT_OFFICER = "DEPARTMENT_OFFICER"
    ROAD_INSPECTOR = "ROAD_INSPECTOR"
    CONTRACTOR = "CONTRACTOR"
    CITIZEN = "CITIZEN"


class ConflictSeverity(str, Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"


class Location(BaseModel):
    lat: float
    lng: float
    address: Optional[str] = None
    road_name: Optional[str] = None
    ward: Optional[str] = None
    geohash: Optional[str] = None


class CitizenInfo(BaseModel):
    uid: str
    name: str
    phone: Optional[str] = None


class AIClassification(BaseModel):
    category: str
    priority: str
    confidence: float


class DuplicateCheck(BaseModel):
    is_duplicate: bool
    duplicate_of: Optional[str] = None
    similarity_score: Optional[float] = None
    reasoning: Optional[str] = None


class ComplaintBase(BaseModel):
    category: ComplaintCategory
    subcategory: Optional[str] = None
    description: str
    location: Location
    photo_urls: Optional[List[str]] = []


class ComplaintCreate(ComplaintBase):
    pass


class ComplaintResponse(ComplaintBase):
    complaint_id: str
    priority: ComplaintPriority
    status: ComplaintStatus
    citizen: CitizenInfo
    assigned_department: Optional[str] = None
    assigned_officer_uid: Optional[str] = None
    sla_deadline: Optional[datetime] = None
    is_duplicate: bool = False
    duplicate_of: Optional[str] = None
    related_complaints: List[str] = []
    related_work_ids: List[str] = []
    ai_classification: Optional[AIClassification] = None
    duplicate_check: Optional[DuplicateCheck] = None
    created_at: datetime
    updated_at: datetime


class WorkOrderBase(BaseModel):
    type: str
    road_name: str
    location: Location
    contractor_id: str
    contractor_name: str
    sanctioned_amount: Optional[float] = None
    dates: dict
    status: WorkOrderStatus = WorkOrderStatus.PENDING
    related_complaint_ids: List[str] = []


class WorkOrderCreate(WorkOrderBase):
    pass


class WorkOrderResponse(WorkOrderBase):
    work_id: str
    before_photos: List[str] = []
    after_photos: List[str] = []
    ai_verification: Optional[dict] = None
    officer_review: Optional[dict] = None
    created_at: datetime
    updated_at: datetime


class PermitBase(BaseModel):
    requesting_department: str
    purpose: str
    road_name: str
    location: Location
    dates: dict


class PermitCreate(PermitBase):
    pass


class PermitResponse(PermitBase):
    permit_id: str
    status: PermitStatus = PermitStatus.SUBMITTED
    conflicts: List[dict] = []
    ai_analysis: Optional[dict] = None
    officer_decision: Optional[dict] = None
    created_at: datetime


class ContractorBase(BaseModel):
    name: str
    registration_no: str
    category: str
    specialization: List[str] = []
    contact_phone: Optional[str] = None


class ContractorResponse(ContractorBase):
    contractor_id: str
    performance: dict = {}
    active_warranties: List[dict] = []


class ReportGenerateRequest(BaseModel):
    type: str
    work_order_id: Optional[str] = None
    complaint_id: Optional[str] = None
    language: str = "both"


class DPDPDataRequest(BaseModel):
    uid: str
    request_type: str  # "access" or "erasure"


class ParkingType(str, Enum):
    TWO_WHEELER = "two_wheeler"
    FOUR_WHEELER = "four_wheeler"
    MIXED = "mixed"
    OTHER = "other"


class ParkingAvailabilityStatus(str, Enum):
    AVAILABLE = "AVAILABLE"
    FULL = "FULL"
    UNKNOWN = "UNKNOWN"


class ParkingStatusUpdateRequest(BaseModel):
    parking_id: str
    station_id: str
    reported_status: ParkingAvailabilityStatus
    note: Optional[str] = None
    reported_by_name: Optional[str] = "Passenger"


class ObstructionReviewRequest(BaseModel):
    decision: str  # "confirm" or "dismiss"
    remarks: Optional[str] = ""
    generate_audit_report: bool = False


class StationComplaintCreate(BaseModel):
    station_id: str
    category: ComplaintCategory
    description: str
    road_name: Optional[str] = None
    priority: ComplaintPriority = ComplaintPriority.MEDIUM
    photo_urls: Optional[List[str]] = []
