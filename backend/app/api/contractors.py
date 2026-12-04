from fastapi import APIRouter, Depends, HTTPException, status
from app.core.security import get_current_user, require_role
from app.services.firestore_service import FirestoreService

router = APIRouter(prefix="/contractors", tags=["contractors"])


@router.get("")
async def list_contractors(
    current_user: dict = Depends(require_role(["ADMIN", "DEPARTMENT_OFFICER"])),
    limit: int = 50,
    offset: int = 0,
):
    all_contractors = FirestoreService.query_collection("contractors", limit=1000)
    paginated = all_contractors[offset:offset + limit]
    return {"contractors": paginated, "count": len(paginated), "total": len(all_contractors), "offset": offset, "limit": limit}


@router.get("/{contractor_id}")
async def get_contractor(contractor_id: str, current_user: dict = Depends(get_current_user)):
    contractor = FirestoreService.get_document("contractors", contractor_id)
    if not contractor:
        raise HTTPException(status_code=404, detail="Contractor not found")
    return contractor


@router.get("/{contractor_id}/works")
async def get_contractor_works(
    contractor_id: str,
    current_user: dict = Depends(get_current_user),
    limit: int = 50,
    offset: int = 0,
):
    all_works = FirestoreService.query_collection(
        "work_orders",
        [("contractor_id", "==", contractor_id)],
        order_by="created_at",
    )
    paginated = all_works[offset:offset + limit]
    return {"contractor_id": contractor_id, "work_orders": paginated, "count": len(paginated), "total": len(all_works), "offset": offset, "limit": limit}