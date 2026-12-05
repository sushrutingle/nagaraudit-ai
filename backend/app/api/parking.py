from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from app.core.security import get_optional_user
from app.schemas import ParkingStatusUpdateRequest, ObstructionReviewRequest
from app.services.metro_parking_service import metro_parking_service

router = APIRouter(prefix="/parking", tags=["parking"])


@router.get("/locations")
async def list_parking_locations(station_id: str | None = Query(default=None)):
    return {"parking_locations": metro_parking_service.list_parking_locations(station_id=station_id)}


@router.get("/status-reports")
async def list_parking_status_reports(
    parking_id: str | None = Query(default=None),
    station_id: str | None = Query(default=None),
):
    return {
        "status_reports": metro_parking_service.list_parking_status_reports(
            parking_id=parking_id,
            station_id=station_id,
        )
    }


@router.post("/status-updates")
async def submit_parking_status_update(
    payload: ParkingStatusUpdateRequest,
    current_user: dict = Depends(get_optional_user),
):
    user = {**current_user, "name": payload.reported_by_name or current_user.get("name", "Passenger")}
    result = metro_parking_service.submit_parking_status(
        parking_id=payload.parking_id,
        station_id=payload.station_id,
        reported_status=payload.reported_status.value,
        note=payload.note,
        user=user,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Parking location not found")
    return result


@router.get("/obstructions")
async def list_obstruction_reports(station_id: str | None = Query(default=None)):
    return {"obstruction_reports": metro_parking_service.list_obstruction_reports(station_id=station_id)}


@router.get("/recurring")
async def get_recurring_parking_issues(station_id: str | None = Query(default=None)):
    return {"clusters": metro_parking_service.get_recurring_clusters(station_id=station_id)}


@router.post("/obstructions/report")
async def report_parking_obstruction(
    station_id: str = Form(...),
    description: str = Form(default=""),
    parking_id: str | None = Form(default=None),
    address: str | None = Form(default=None),
    road_name: str | None = Form(default=None),
    lat: float | None = Form(default=None),
    lng: float | None = Form(default=None),
    file: UploadFile = File(...),
    current_user: dict = Depends(get_optional_user),
):
    from app.utils.image_processor import validate_image

    image_bytes = await file.read()
    if not image_bytes or not validate_image(image_bytes):
        raise HTTPException(status_code=400, detail="Valid photograph is required")

    result = await metro_parking_service.submit_obstruction_report(
        station_id=station_id,
        description=description,
        image_bytes=image_bytes,
        content_type=file.content_type or "image/jpeg",
        parking_id=parking_id or None,
        address=address or None,
        road_name=road_name or None,
        lat=lat,
        lng=lng,
        user=current_user,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Metro station not found")
    return result


@router.post("/obstructions/{report_id}/review")
async def review_parking_obstruction(
    report_id: str,
    payload: ObstructionReviewRequest,
    current_user: dict = Depends(get_optional_user),
):
    if payload.decision not in ("confirm", "dismiss"):
        raise HTTPException(status_code=400, detail="decision must be 'confirm' or 'dismiss'")

    result = await metro_parking_service.review_obstruction_report(
        report_id=report_id,
        decision=payload.decision,
        remarks=payload.remarks or "",
        generate_audit=payload.generate_audit_report,
        reviewer=current_user,
    )
    if not result:
        raise HTTPException(status_code=404, detail="Obstruction report not found")
    return result

