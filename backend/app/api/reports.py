from fastapi import APIRouter, Depends, HTTPException, status, Request
from app.core.security import get_current_user, require_role
from app.services.firestore_service import FirestoreService
from app.services.gemini_service import gemini_service
from app.core.database import db
from app.schemas import ReportGenerateRequest
import uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/reports", tags=["reports"])


@router.post("/generate")
async def generate_report(
    report_req: ReportGenerateRequest,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    report_type = report_req.type
    work_order_id = report_req.work_order_id
    complaint_id = report_req.complaint_id
    language = report_req.language

    complaint_data = {}
    work_order_data = {}
    verification_results = {}
    contractor_data = {}

    if complaint_id:
        complaint_data = FirestoreService.get_document("complaints", complaint_id) or {}
    if work_order_id:
        work_order_data = FirestoreService.get_document("work_orders", work_order_id) or {}
        verification_results = work_order_data.get("ai_verification", {})
        contractor_id = work_order_data.get("contractor_id")
        if contractor_id:
            contractor_data = FirestoreService.get_document("contractors", contractor_id) or {}

    report = await gemini_service.generate_audit_report(
        complaint_data, work_order_data, verification_results, contractor_data, language
    )

    report_id = f"RPT-{datetime.now().year}-{uuid.uuid4().hex[:8].upper()}"
    report_data = {
        "report_id": report_id,
        "type": report_type,
        "related_work_id": work_order_id,
        "related_complaint_ids": [complaint_id] if complaint_id else [],
        "summary_en": report.get("summary_en", ""),
        "summary_mr": report.get("summary_mr", ""),
        "findings": report.get("findings", []),
        "recommendations": report.get("recommendations", []),
        "generated_at": datetime.now(timezone.utc),
        "generated_by": "GEMINI_AI",
        "reviewed_by": None,
        "review_status": "PENDING",
    }
    FirestoreService.create_document("audit_reports", report_id, report_data)
    return report_data


@router.get("/{report_id}")
async def get_report(report_id: str, current_user: dict = Depends(get_current_user)):
    report = FirestoreService.get_document("audit_reports", report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report


@router.get("")
async def list_reports(
    current_user: dict = Depends(get_current_user),
    limit: int = 50,
    offset: int = 0,
):
    all_reports = FirestoreService.query_collection("audit_reports", limit=1000)
    paginated = all_reports[offset:offset + limit]
    return {"reports": paginated, "count": len(paginated), "total": len(all_reports), "offset": offset, "limit": limit}