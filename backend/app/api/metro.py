from fastapi import APIRouter, Depends, HTTPException
from app.core.security import get_optional_user
from app.schemas import StationComplaintCreate
from app.services.metro_parking_service import metro_parking_service

router = APIRouter(prefix="/metro", tags=["metro"])


@router.get("/stations")
async def list_metro_stations():
    return {"stations": metro_parking_service.list_stations()}


@router.get("/stations/{station_id}")
async def get_metro_station_passport(station_id: str):
    passport = metro_parking_service.get_station_passport(station_id)
    if not passport:
        raise HTTPException(status_code=404, detail="Metro station not found")
    return passport


@router.post("/stations/{station_id}/summarize")
async def refresh_station_summary(
    station_id: str,
    current_user: dict = Depends(get_optional_user),
):
    summary = await metro_parking_service.refresh_station_summary(station_id)
    if not summary:
        raise HTTPException(status_code=404, detail="Metro station not found")
    return summary


@router.post("/stations/{station_id}/complaints")
async def create_station_complaint(
    station_id: str,
    payload: StationComplaintCreate,
    current_user: dict = Depends(get_optional_user),
):
    doc = metro_parking_service.create_station_complaint(
        station_id=station_id,
        payload=payload.model_dump(),
        user=current_user,
    )
    if not doc:
        raise HTTPException(status_code=404, detail="Metro station not found")
    return doc


@router.get("/dashboard-overview")
async def get_metro_dashboard_overview():
    return metro_parking_service.get_dashboard_overview()


@router.post("/seed-demo")
async def seed_metro_demo_data():
    return metro_parking_service.seed_demo_to_firestore()

