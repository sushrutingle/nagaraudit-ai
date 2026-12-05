from fastapi import APIRouter, Depends, HTTPException, status, Request, UploadFile, File, Query, Form
from app.core.security import get_current_user, require_role
from app.services.firestore_service import FirestoreService
from app.services.gemini_service import gemini_service
from app.services.storage_service import storage_service
from app.core.audit import AuditLogger
from app.core.logging import logger
from app.core.database import db
from app.schemas import (
    ComplaintCreate, ComplaintResponse, DuplicateCheck,
    WorkOrderCreate, WorkOrderResponse,
    PermitCreate, PermitResponse,
    ReportGenerateRequest, DPDPDataRequest,
    AIClassification,
)
import uuid
from datetime import datetime, timezone, timedelta

router = APIRouter(prefix="/complaints", tags=["complaints"])

DEPARTMENT_MAP = {
    "ROAD_POTHOLE": "ROAD_DEPT",
    "ROAD_DAMAGE": "ROAD_DEPT",
    "DRAINAGE_BLOCKED": "DRAINAGE_DEPT",
    "STREETLIGHT_BROKEN": "ELECTRICAL_DEPT",
    "FOOTPATH_DAMAGED": "ROAD_DEPT",
    "GARBAGE_MISSED": "SWM_DEPT",
    "ILLEGAL_DUMPING": "SWM_DEPT",
    "OTHER": "ROAD_DEPT",
}

SLA_CONFIG = {
    "ROAD_POTHOLE": {"max_resolution_days": 7},
    "ROAD_DAMAGE": {"max_resolution_days": 14},
    "DRAINAGE_BLOCKED": {"max_resolution_days": 3},
    "STREETLIGHT_BROKEN": {"max_resolution_days": 7},
    "FOOTPATH_DAMAGED": {"max_resolution_days": 15},
    "GARBAGE_MISSED": {"max_resolution_days": 2},
    "ILLEGAL_DUMPING": {"max_resolution_days": 5},
    "OTHER": {"max_resolution_days": 7},
}


@router.post("/transcribe-audio")
async def transcribe_complaint_audio(
    file: UploadFile = File(...),
    language: str = Query(default="auto"),
):
    audio_bytes = await file.read()
    if not audio_bytes:
        raise HTTPException(status_code=400, detail="Empty audio file")
    try:
        transcript = await gemini_service.transcribe_audio(
            audio_bytes=audio_bytes,
            mime_type=file.content_type or "audio/webm",
            language=language,
        )
        return {"transcript": transcript}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Audio transcription failed: {str(e)}")


@router.post("/analyze-photo")
async def analyze_complaint_photo(
    file: UploadFile = File(...),
    selected_category: str = Form(default=""),
    description: str = Form(default=""),
):
    from app.utils.image_processor import validate_image

    image_bytes = await file.read()
    if not image_bytes or not validate_image(image_bytes):
        raise HTTPException(status_code=400, detail="Invalid or empty image file")

    cloudinary_url = None
    try:
        blob_name = f"complaints/preview/{uuid.uuid4().hex}"
        cloudinary_url = storage_service.upload_file(
            image_bytes,
            blob_name,
            file.content_type or "image/jpeg",
        )
    except Exception as upload_err:
        logger.warning(f"Optional Cloudinary upload skipped during photo analysis: {str(upload_err)}")

    try:
        analysis = await gemini_service.analyze_complaint_image(
            image_bytes=image_bytes,
            mime_type=file.content_type or "image/jpeg",
            selected_category=selected_category,
            description=description,
        )
        return {**analysis, "cloudinary_url": cloudinary_url}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Image analysis failed: {str(e)}")


@router.post("", response_model=ComplaintResponse)
async def create_complaint(
    complaint: ComplaintCreate,
    current_user: dict = Depends(get_current_user),
):
    complaint_id = f"PMC-GR-{datetime.now().year}-{uuid.uuid4().hex[:8].upper()}"
    category = complaint.category
    priority = complaint.ai_classification.priority if complaint.ai_classification else "MEDIUM"
    sla_days = SLA_CONFIG.get(category, {}).get("max_resolution_days", 7)
    sla_deadline = datetime.now(timezone.utc) + timedelta(days=sla_days)

    data = {
        "complaint_id": complaint_id,
        "category": category,
        "subcategory": complaint.subcategory,
        "description": complaint.description,
        "priority": priority,
        "status": "OPEN",
        "location": complaint.location.model_dump(),
        "citizen": {
            "uid": current_user["uid"],
            "name": current_user.get("name", "Citizen"),
            "phone": current_user.get("phone"),
        },
        "photos": [storage_service.get_image_url(p) for p in complaint.photo_urls],
        "assigned_department": DEPARTMENT_MAP.get(category, "ROAD_DEPT"),
        "assigned_officer_uid": None,
        "sla_deadline": sla_deadline,
        "is_duplicate": False,
        "duplicate_of": None,
        "related_complaints": [],
        "related_work_ids": [],
        "ai_classification": complaint.ai_classification.model_dump() if complaint.ai_classification else None,
        "duplicate_check": {"is_duplicate": False},
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }

    FirestoreService.create_document("complaints", complaint_id, data)
    FirestoreService.log_audit(
        current_user["uid"], "CREATE_COMPLAINT", "complaint", complaint_id,
        {"category": category, "priority": priority}
    )

    return ComplaintResponse(
        complaint_id=complaint_id,
        status="OPEN",
        assigned_department=data["assigned_department"],
        sla_deadline=sla_deadline,
        ai_classification=data.get("ai_classification"),
        duplicate_check=data.get("duplicate_check"),
        **{k: v for k, v in data.items() if k not in ["complaint_id", "status", "assigned_department", "sla_deadline", "ai_classification", "duplicate_check"]},
    )


@router.get("")
async def list_complaints(
    current_user: dict = Depends(get_current_user),
    status_filter: str = None,
    department: str = None,
    ward: str = None,
    limit: int = 50,
    offset: int = 0,
):
    filters = []
    if status_filter:
        filters.append(("status", "==", status_filter))
    if department:
        filters.append(("assigned_department", "==", department))
    if ward:
        filters.append(("location.ward", "==", ward))

    all_complaints = FirestoreService.query_collection("complaints", filters, order_by="created_at")
    paginated = all_complaints[offset:offset + limit]
    return {"complaints": paginated, "count": len(paginated), "total": len(all_complaints), "offset": offset, "limit": limit}


@router.get("/{complaint_id}")
async def get_complaint(complaint_id: str, current_user: dict = Depends(get_current_user)):
    complaint = FirestoreService.get_document("complaints", complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")
    return complaint


@router.patch("/{complaint_id}")
async def update_complaint(
    complaint_id: str,
    body: dict,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    complaint = FirestoreService.get_document("complaints", complaint_id)
    if not complaint:
        raise HTTPException(status_code=404, detail="Complaint not found")

    FirestoreService.update_document("complaints", complaint_id, body)
    FirestoreService.log_audit(
        current_user["uid"], "UPDATE_COMPLAINT", "complaint", complaint_id,
        {"updated_fields": list(body.keys())}
    )
    return {"message": "Complaint updated"}


@router.post("/{complaint_id}/photos")
async def upload_complaint_photo(
    complaint_id: str,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    contents = await file.read()
    blob_name = f"complaints/{complaint_id}/{uuid.uuid4().hex}.jpg"
    url = storage_service.upload_file(contents, blob_name, file.content_type)

    complaint = FirestoreService.get_document("complaints", complaint_id)
    if complaint:
        photos = complaint.get("photos", [])
        photos.append(url)
        FirestoreService.update_document("complaints", complaint_id, {"photos": photos})

    return {"photo_url": url}


@router.get("/duplicates")
async def check_duplicates(
    lat: float,
    lng: float,
    category: str,
    current_user: dict = Depends(get_current_user),
):
    from app.utils.geohash import encode_geohash
    geohash = encode_geohash(lat, lng, 7)
    complaints = FirestoreService.query_collection(
        "complaints",
        [("location.geohash", ">=", geohash[:-1]), ("category", "==", category)],
        limit=20,
    )
    return {"is_duplicate": len(complaints) > 0, "similar_complaints": complaints[:5]}


@router.get("/overdue")
async def get_overdue_complaints(current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"]))):
    now = datetime.now(timezone.utc)
    overdue = FirestoreService.query_collection(
        "complaints",
        [("sla_deadline", "<", now), ("status", "!=", "CLOSED")],
        order_by="sla_deadline",
        limit=50,
    )
    return {"overdue_complaints": overdue, "count": len(overdue)}


@router.get("/recurring")
async def get_recurring_failures(current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"]))):
    complaints = FirestoreService.query_collection("complaints", limit=500)
    location_counts = {}
    for c in complaints:
        key = f"{c.get('location', {}).get('road_name', 'unknown')}_{c.get('category', 'unknown')}"
        location_counts[key] = location_counts.get(key, 0) + 1
    recurring = [{"location_key": k, "complaint_count": v} for k, v in location_counts.items() if v >= 3]
    return {"recurring_failures": recurring}