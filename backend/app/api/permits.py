from fastapi import APIRouter, Depends, HTTPException, status, Request
from app.core.security import get_current_user, require_role
from app.services.firestore_service import FirestoreService
from app.services.gemini_service import gemini_service
from app.core.database import db
import uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/permits/excavation", tags=["excavation-permits"])


@router.post("")
async def create_permit(
    body: dict,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    permit_id = f"PMC-EXC-{datetime.now().year}-{uuid.uuid4().hex[:8].upper()}"
    data = {
        "permit_id": permit_id,
        "requesting_department": body.get("requesting_department"),
        "purpose": body.get("purpose"),
        "road_name": body.get("road_name"),
        "location": body.get("location", {}),
        "dates": body.get("dates", {}),
        "status": "SUBMITTED",
        "conflicts": [],
        "ai_analysis": None,
        "officer_decision": None,
        "created_at": datetime.now(timezone.utc),
    }
    FirestoreService.create_document("excavation_permits", permit_id, data)
    return data


@router.get("")
async def list_permits(
    current_user: dict = Depends(get_current_user),
    status_filter: str = None,
    limit: int = 50,
    offset: int = 0,
):
    filters = []
    if status_filter:
        filters.append(("status", "==", status_filter))
    all_permits = FirestoreService.query_collection("excavation_permits", filters, order_by="created_at")
    paginated = all_permits[offset:offset + limit]
    return {"permits": paginated, "count": len(paginated), "total": len(all_permits), "offset": offset, "limit": limit}


@router.get("/{permit_id}")
async def get_permit(permit_id: str, current_user: dict = Depends(get_current_user)):
    permit = FirestoreService.get_document("excavation_permits", permit_id)
    if not permit:
        raise HTTPException(status_code=404, detail="Permit not found")
    return permit


@router.post("/{permit_id}/conflict-check")
async def conflict_check(
    permit_id: str,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    permit = FirestoreService.get_document("excavation_permits", permit_id)
    if not permit:
        raise HTTPException(status_code=404, detail="Permit not found")

    location = permit.get("location", {})
    lat = location.get("lat", 0)
    lng = location.get("lng", 0)

    from app.utils.geohash import encode_geohash, is_within_radius
    geohash = encode_geohash(lat, lng, 7)
    nearby_works = FirestoreService.query_collection(
        "work_orders",
        [("location.geohash", ">=", geohash[:-1])],
        limit=50,
    )

    conflicts = []
    for work in nearby_works:
        w_loc = work.get("location", {})
        if is_within_radius(lat, lng, w_loc.get("lat", 0), w_loc.get("lng", 0), 50):
            warranty_end = work.get("dates", {}).get("warranty_end")
            if warranty_end:
                warranty_end_dt = datetime.fromisoformat(warranty_end.replace("Z", "+00:00")) if isinstance(warranty_end, str) else warranty_end
                if warranty_end_dt > datetime.now(timezone.utc):
                    conflicts.append({
                        "type": "WARRANTY_CONFLICT",
                        "severity": "HIGH",
                        "conflicting_work_id": work.get("work_id"),
                        "road_name": work.get("road_name"),
                        "work_type": work.get("type"),
                        "completed": work.get("dates", {}).get("actual_completion"),
                        "warranty_end": warranty_end,
                        "contractor": work.get("contractor_name"),
                        "wasted_expenditure": work.get("sanctioned_amount", 0),
                        "description": f"Road resurfaced, warranty active until {warranty_end}",
                    })

    ai_analysis = await gemini_service.detect_conflicts(permit, nearby_works)

    FirestoreService.update_document("excavation_permits", permit_id, {
        "status": "CONFLICT_DETECTED" if conflicts else "CONFLICT_CHECK",
        "conflicts": conflicts,
        "ai_analysis": ai_analysis,
    })

    return {
        "conflicts": conflicts,
        "ai_analysis": ai_analysis,
        "nearby_works_count": len(nearby_works),
        "nearby_pending_permits": 0,
    }


@router.patch("/{permit_id}")
async def decide_permit(
    permit_id: str,
    body: dict,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    decision = body.get("decision")
    remarks = body.get("remarks", "")
    new_status = "APPROVED" if decision == "approve" else "REJECTED"

    FirestoreService.update_document("excavation_permits", permit_id, {
        "status": new_status,
        "officer_decision": {
            "decision": decision,
            "reviewed_by": current_user["uid"],
            "reviewed_at": datetime.now(timezone.utc).isoformat(),
            "remarks": remarks,
        },
    })
    return {"message": f"Permit {decision}d", "status": new_status}