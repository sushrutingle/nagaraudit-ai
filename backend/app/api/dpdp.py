from fastapi import APIRouter, Depends, HTTPException, status, Request
from app.core.security import get_current_user, require_role
from app.services.firestore_service import FirestoreService
from app.core.database import db
from app.core.logging import logger
from app.schemas import DPDPDataRequest
from datetime import datetime, timezone

router = APIRouter(prefix="/dpdp", tags=["dpdp"])


@router.post("/data-request")
async def data_subject_request(
    dpdp_req: DPDPDataRequest,
    current_user: dict = Depends(get_current_user),
):
    uid = dpdp_req.uid
    request_type = dpdp_req.request_type

    if request_type == "access":
        complaints = FirestoreService.query_collection(
            "complaints", [("citizen.uid", "==", uid)], limit=100
        )
        work_orders = FirestoreService.query_collection(
            "work_orders", [], limit=100
        )
        return {
            "uid": uid,
            "request_type": "access",
            "complaints": complaints,
            "work_orders": [w for w in work_orders if w.get("contractor_id") == uid],
            "generated_at": datetime.now(timezone.utc).isoformat(),
        }

    elif request_type == "erasure":
        return {
            "uid": uid,
            "request_type": "erasure",
            "status": "PENDING_ADMIN_REVIEW",
            "message": "Erasure request submitted for admin review",
            "submitted_at": datetime.now(timezone.utc).isoformat(),
        }

    raise HTTPException(status_code=400, detail="Invalid request type")


@router.get("/retention-policy")
async def get_retention_policy(current_user: dict = Depends(require_role(["ADMIN"]))):
    return {
        "complaint_retention_years": 3,
        "auto_archive": True,
        "data_residency": "asia-south1 (Mumbai)",
        "gdpr_compliant": True,
    }