from fastapi import APIRouter, Depends, HTTPException, status, Request, UploadFile, File, Query
from app.core.security import get_current_user, require_role
from app.services.firestore_service import FirestoreService
from app.services.gemini_service import gemini_service
from app.services.storage_service import storage_service
from app.core.audit import AuditLogger
from app.core.logging import logger
from app.core.database import db
from app.schemas import WorkOrderCreate, WorkOrderResponse
import uuid
from datetime import datetime, timezone

router = APIRouter(prefix="/work-orders", tags=["work-orders"])


@router.post("", response_model=WorkOrderResponse)
async def create_work_order(
    work_order: WorkOrderCreate,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    work_id = f"PMC-RW-{datetime.now().year}-{uuid.uuid4().hex[:8].upper()}"
    data = {
        "work_id": work_id,
        "type": work_order.type,
        "road_name": work_order.road_name,
        "location": work_order.location.model_dump(),
        "contractor_id": work_order.contractor_id,
        "contractor_name": work_order.contractor_name,
        "sanctioned_amount": work_order.sanctioned_amount,
        "dates": work_order.dates,
        "status": "PENDING",
        "before_photos": [],
        "after_photos": [],
        "ai_verification": None,
        "officer_review": None,
        "related_complaint_ids": work_order.related_complaint_ids,
        "created_at": datetime.now(timezone.utc),
        "updated_at": datetime.now(timezone.utc),
    }
    FirestoreService.create_document("work_orders", work_id, data)
    FirestoreService.log_audit(current_user["uid"], "CREATE_WORK_ORDER", "work_order", work_id, {"type": work_order.type})
    return data


@router.get("")
async def list_work_orders(
    current_user: dict = Depends(get_current_user),
    status_filter: str = None,
    contractor_id: str = None,
    limit: int = 50,
    offset: int = 0,
):
    filters = []
    if status_filter:
        filters.append(("status", "==", status_filter))
    if contractor_id:
        filters.append(("contractor_id", "==", contractor_id))
    all_work_orders = FirestoreService.query_collection("work_orders", filters, order_by="created_at")
    paginated = all_work_orders[offset:offset + limit]
    return {"work_orders": paginated, "count": len(paginated), "total": len(all_work_orders), "offset": offset, "limit": limit}


@router.get("/{work_id}")
async def get_work_order(work_id: str, current_user: dict = Depends(get_current_user)):
    work_order = FirestoreService.get_document("work_orders", work_id)
    if not work_order:
        raise HTTPException(status_code=404, detail="Work order not found")
    return work_order


@router.patch("/{work_id}")
async def update_work_order(
    work_id: str,
    body: dict,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    FirestoreService.update_document("work_orders", work_id, body)
    FirestoreService.log_audit(current_user["uid"], "UPDATE_WORK_ORDER", "work_order", work_id, {"updated_fields": list(body.keys())})
    return {"message": "Work order updated"}


@router.post("/{work_id}/photos")
async def upload_work_order_photo(
    work_id: str,
    photo_type: str = Query(..., pattern="^(before|after)$"),
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
):
    work_order = FirestoreService.get_document("work_orders", work_id)
    if not work_order:
        raise HTTPException(status_code=404, detail="Work order not found")

    contents = await file.read()
    if not contents:
        raise HTTPException(status_code=400, detail="Empty file uploaded")

    upload_result = storage_service.upload_file_with_metadata(
        file_bytes=contents,
        destination_blob_name=uuid.uuid4().hex,
        content_type=file.content_type or "image/jpeg",
        folder=f"nagaraudit/work_orders/{work_id}/{photo_type}",
    )

    field_name = "before_photos" if photo_type == "before" else "after_photos"
    photos = list(work_order.get(field_name, []))
    photos.append(upload_result["photo_url"])
    FirestoreService.update_document("work_orders", work_id, {field_name: photos})
    FirestoreService.log_audit(
        current_user["uid"],
        "UPLOAD_WORK_ORDER_PHOTO",
        "work_order",
        work_id,
        {"photo_type": photo_type, "public_id": upload_result["public_id"]},
    )
    return {
        "work_id": work_id,
        "photo_type": photo_type,
        "photo_url": upload_result["photo_url"],
        "public_id": upload_result["public_id"],
    }


@router.get("/{work_id}/comparison")
async def get_before_after_comparison(
    work_id: str,
    current_user: dict = Depends(get_current_user),
):
    work_order = FirestoreService.get_document("work_orders", work_id)
    if not work_order:
        raise HTTPException(status_code=404, detail="Work order not found")

    before_urls = [storage_service.get_image_url(p) for p in work_order.get("before_photos", [])]
    after_urls = [storage_service.get_image_url(p) for p in work_order.get("after_photos", [])]
    pairs = [
        {"before_url": before_urls[i], "after_url": after_urls[i]}
        for i in range(min(len(before_urls), len(after_urls)))
    ]

    return {
        "work_id": work_id,
        "road_name": work_order.get("road_name"),
        "type": work_order.get("type"),
        "status": work_order.get("status"),
        "before_photos": before_urls,
        "after_photos": after_urls,
        "pairs": pairs,
        "ai_verification": work_order.get("ai_verification"),
    }


@router.post("/{work_id}/completion")
async def submit_completion(
    work_id: str,
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    work_order = FirestoreService.get_document("work_orders", work_id)
    if not work_order:
        raise HTTPException(status_code=404, detail="Work order not found")

    after_photos = list(work_order.get("after_photos", []))
    submitted_urls = [
        storage_service.get_image_url(url) for url in body.get("after_photo_urls", [])
    ]
    after_photos.extend(submitted_urls)

    FirestoreService.update_document("work_orders", work_id, {
        "after_photos": after_photos,
        "dates": {**work_order.get("dates", {}), "actual_completion": body.get("completion_date")},
        "status": "WORK_COMPLETED",
    })
    FirestoreService.log_audit(current_user["uid"], "SUBMIT_COMPLETION", "work_order", work_id, {"photos_count": len(submitted_urls)})
    return {"message": "Completion evidence submitted", "after_photos": after_photos}


@router.post("/{work_id}/verify")
async def verify_repair(
    work_id: str,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    work_order = FirestoreService.get_document("work_orders", work_id)
    if not work_order:
        raise HTTPException(status_code=404, detail="Work order not found")

    before_photos = work_order.get("before_photos", [])
    after_photos = work_order.get("after_photos", [])

    if not before_photos or not after_photos:
        raise HTTPException(status_code=400, detail="Missing before or after photos")

    before_url = storage_service.get_image_url(before_photos[0])
    after_url = storage_service.get_image_url(after_photos[0])

    result = await gemini_service.verify_repair(
        before_photo_url=before_url,
        after_photo_url=after_url,
        work_context={"type": work_order.get("type"), "road_name": work_order.get("road_name"), "description": ""},
    )

    status_val = "AI_APPROVED"
    if result.get("damage_still_visible") or result.get("repair_quality", 5) < 3 or result.get("confidence", 1) < 0.6:
        status_val = "FLAGGED"

    FirestoreService.update_document("work_orders", work_id, {
        "ai_verification": {
            **result,
            "status": status_val,
            "before_photo_url": before_url,
            "after_photo_url": after_url,
            "verified_at": datetime.now(timezone.utc).isoformat(),
        },
        "status": "FLAGGED" if status_val == "FLAGGED" else "WORK_COMPLETED",
    })
    FirestoreService.log_audit(current_user["uid"], "VERIFY_REPAIR", "work_order", work_id, {"result": result})
    return result


@router.post("/{work_id}/review")
async def officer_review(
    work_id: str,
    body: dict,
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
):
    decision = body.get("decision")
    remarks = body.get("remarks", "")

    work_order = FirestoreService.get_document("work_orders", work_id)
    if not work_order:
        raise HTTPException(status_code=404, detail="Work order not found")

    new_status = "VERIFIED" if decision == "approve" else "REJECTED"
    FirestoreService.update_document("work_orders", work_id, {
        "officer_review": {
            "status": new_status,
            "reviewed_by": current_user["uid"],
            "reviewed_at": datetime.now(timezone.utc).isoformat(),
            "decision": decision,
            "remarks": remarks,
        },
        "status": new_status,
    })
    FirestoreService.log_audit(current_user["uid"], "OFFICER_REVIEW", "work_order", work_id, {"decision": decision, "remarks": remarks})
    return {"message": f"Work order {decision}d", "status": new_status}
