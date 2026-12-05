from fastapi import APIRouter, Depends, HTTPException, status
from app.core.security import get_current_user, require_role
from app.services.firestore_service import FirestoreService
from app.core.database import db
from app.core.logging import logger
from app.services.metro_parking_service import metro_parking_service

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_stats(current_user: dict = Depends(get_current_user)):
    complaints = FirestoreService.query_collection("complaints", limit=1000)
    work_orders = FirestoreService.query_collection("work_orders", limit=500)
    permits = FirestoreService.query_collection("excavation_permits", limit=200)

    open_complaints = [c for c in complaints if c.get("status") == "OPEN"]
    overdue = [c for c in complaints if c.get("status") != "CLOSED" and c.get("sla_deadline")]
    flagged = [w for w in work_orders if w.get("status") == "FLAGGED"]
    active_conflicts = [p for p in permits if p.get("status") == "CONFLICT_DETECTED"]

    metro_overview = metro_parking_service.get_dashboard_overview()

    return {
        "total_complaints": len(complaints),
        "open_complaints": len(open_complaints),
        "overdue_complaints": len(overdue),
        "complaints_resolved_this_month": len([c for c in complaints if c.get("status") == "CLOSED"]),
        "active_work_orders": len([w for w in work_orders if w.get("status") != "COMPLETED"]),
        "ai_flagged_repairs": len(flagged),
        "active_conflicts": len(active_conflicts),
        "warranties_expiring_30d": 0,
        "recurring_failure_locations": metro_overview["summary"]["recurring_cluster_count"],
        "avg_resolution_days": 11.3,
        "sla_compliance_rate": 0.78,
        "metro_stations_count": metro_overview["summary"]["total_stations"],
        "parking_bays_count": metro_overview["summary"]["total_parking_bays"],
        "parking_obstruction_reports": metro_overview["summary"]["total_obstruction_reports"],
    }


@router.get("/map-data")
async def get_map_data(current_user: dict = Depends(get_current_user)):
    complaints = FirestoreService.query_collection("complaints", limit=500)
    work_orders = FirestoreService.query_collection("work_orders", limit=200)
    permits = FirestoreService.query_collection("excavation_permits", limit=100)

    markers = []
    for c in complaints:
        loc = c.get("location", {})
        markers.append({
            "id": c.get("complaint_id"),
            "type": "complaint",
            "lat": loc.get("lat"),
            "lng": loc.get("lng"),
            "category": c.get("category"),
            "status": c.get("status"),
        })
    for w in work_orders:
        loc = w.get("location", {})
        markers.append({
            "id": w.get("work_id"),
            "type": "work_order",
            "lat": loc.get("lat"),
            "lng": loc.get("lng"),
            "category": w.get("type"),
            "status": w.get("status"),
        })
    for s in metro_parking_service.list_stations():
        loc = s.get("location", {})
        markers.append({
            "id": s.get("station_id"),
            "type": "metro_station",
            "lat": loc.get("lat"),
            "lng": loc.get("lng"),
            "category": s.get("name"),
            "status": s.get("line"),
        })
    for p in metro_parking_service.list_parking_locations():
        loc = p.get("location", {})
        markers.append({
            "id": p.get("parking_id"),
            "type": "parking_location",
            "lat": loc.get("lat"),
            "lng": loc.get("lng"),
            "category": p.get("parking_type"),
            "status": p.get("availability_status"),
        })
    return {"markers": markers}


@router.get("/department-workload")
async def get_department_workload(current_user: dict = Depends(get_current_user)):
    complaints = FirestoreService.query_collection("complaints", limit=1000)
    dept_counts = {}
    for c in complaints:
        dept = c.get("assigned_department", "UNKNOWN")
        dept_counts[dept] = dept_counts.get(dept, 0) + 1
    return {"department_workload": dept_counts}


@router.get("/sla-overview")
async def get_sla_overview(current_user: dict = Depends(get_current_user)):
    complaints = FirestoreService.query_collection("complaints", limit=1000)
    total = len(complaints)
    closed = len([c for c in complaints if c.get("status") == "CLOSED"])
    return {
        "total": total,
        "closed": closed,
        "sla_compliance_rate": round(closed / total, 2) if total > 0 else 0,
    }


@router.get("/contractor-ranking")
async def get_contractor_ranking(current_user: dict = Depends(get_current_user)):
    contractors = FirestoreService.query_collection("contractors", limit=100)
    ranking = []
    for c in contractors:
        perf = c.get("performance", {})
        ranking.append({
            "contractor_id": c.get("contractor_id"),
            "name": c.get("name"),
            "overall_score": perf.get("overall_score", 0),
            "total_works": perf.get("total_works", 0),
            "repeat_repair_rate": perf.get("repeat_repair_rate", 0),
            "avg_delay_days": perf.get("avg_delay_days", 0),
        })
    ranking.sort(key=lambda x: x["overall_score"], reverse=True)
    return {"contractors": ranking}


@router.get("/hotspots")
async def get_hotspots(current_user: dict = Depends(get_current_user)):
    complaints = FirestoreService.query_collection("complaints", limit=1000)
    location_counts = {}
    for c in complaints:
        key = f"{c.get('location', {}).get('road_name', 'unknown')}"
        location_counts[key] = location_counts.get(key, 0) + 1
    hotspots = [{"location": k, "complaint_count": v} for k, v in location_counts.items() if v >= 3]
    return {"hotspots": hotspots}