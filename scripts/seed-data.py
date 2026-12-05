import sys
import os
import uuid
import random
from datetime import datetime, timedelta, timezone

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import db
from app.core.logging import logger
from app.utils.geohash import encode_geohash
from app.seeds.metro_demo_data import (
    build_metro_stations,
    build_station_profiles,
    build_parking_locations,
    build_parking_status_reports,
    build_obstruction_reports,
    build_linked_metro_complaints,
    build_linked_metro_work_orders,
    build_linked_metro_audit_report,
)


WARDS = [
    "Aundh-Baner", "Kothrud-Bavdhan", "Warje-Karvenagar", "Dhankawadi-Sahakarnagar",
    "Hadapsar-Mundhwa", "Kondhwa-Yewalewadi", "Bibwewadi", "Kasba-Vishrambaug Wada",
    "Shivajinagar-Ghole Road", "Nagar Road-Wadgaon Sheri", "Dhanori-Lohegaon",
    "Yerawada-Kalas", "Kharadi-Chandannagar", "Wanowrie-Ramtekdi", "Sinhagad Road",
]

ROADS = [
    {"name": "Karve Road", "lat": 18.5134, "lng": 73.8407, "ward": "Kothrud-Bavdhan"},
    {"name": "FC Road", "lat": 18.5220, "lng": 73.8420, "ward": "Shivajinagar-Ghole Road"},
    {"name": "JM Road", "lat": 18.5190, "lng": 73.8510, "ward": "Shivajinagar-Ghole Road"},
    {"name": "Sinhagad Road", "lat": 18.4830, "lng": 73.8300, "ward": "Sinhagad Road"},
    {"name": "Satara Road", "lat": 18.4700, "lng": 73.8600, "ward": "Dhankawadi-Sahakarnagar"},
    {"name": "Baner Road", "lat": 18.5600, "lng": 73.7800, "ward": "Aundh-Baner"},
    {"name": "Hadapsar Road", "lat": 18.5300, "lng": 73.9200, "ward": "Hadapsar-Mundhwa"},
    {"name": "University Road", "lat": 18.5300, "lng": 73.8200, "ward": "Kothrud-Bavdhan"},
    {"name": "NIBM Road", "lat": 18.4600, "lng": 73.9100, "ward": "Kondhwa-Yewalewadi"},
    {"name": "Paud Road", "lat": 18.5000, "lng": 73.8100, "ward": "Kothrud-Bavdhan"},
]

CONTRACTORS = [
    {"name": "Sahyadri Infrastructure Pvt. Ltd.", "reg": "PMC/RC/2023/087", "repeat_rate": 0.21},
    {"name": "Deccan Constructions", "reg": "PMC/RC/2023/034", "repeat_rate": 0.15},
    {"name": "Pune Builders Ltd.", "reg": "PMC/RC/2023/056", "repeat_rate": 0.08},
    {"name": "Royal Infra", "reg": "PMC/RC/2023/112", "repeat_rate": 0.32},
    {"name": "Metro Civil Works", "reg": "PMC/RC/2023/078", "repeat_rate": 0.12},
]

CATEGORIES = ["ROAD_POTHOLE", "ROAD_DAMAGE", "DRAINAGE_BLOCKED", "STREETLIGHT_BROKEN", "FOOTPATH_DAMAGED"]


def seed_complaints(batch, count=150):
    logger.info(f"Seeding {count} complaints...")
    for i in range(count):
        road = random.choice(ROADS)
        ward = random.choice(WARDS)
        category = random.choice(CATEGORIES)
        lat = road["lat"] + random.uniform(-0.005, 0.005)
        lng = road["lng"] + random.uniform(-0.005, 0.005)
        complaint_id = f"PMC-GR-{datetime.now().year}-{i + 1:05d}"
        created = datetime.now(timezone.utc) - timedelta(days=random.randint(1, 90))

        doc = {
            "complaint_id": complaint_id,
            "category": category,
            "subcategory": "MAJOR",
            "description": f"Issue on {road['name']} near {ward}",
            "priority": random.choice(["LOW", "MEDIUM", "HIGH"]),
            "status": random.choice(["OPEN", "ASSIGNED", "IN_PROGRESS", "WORK_COMPLETED", "CLOSED"]),
            "location": {"lat": lat, "lng": lng, "address": f"{road['name']}, {ward}, Pune", "road_name": road["name"], "ward": ward, "geohash": encode_geohash(lat, lng, 7)},
            "citizen": {"uid": f"user_{i}", "name": f"Citizen {i}", "phone": f"+9198{random.randint(10000000, 99999999)}"},
            "photos": [],
            "assigned_department": "ROAD_DEPT",
            "assigned_officer_uid": None,
            "sla_deadline": created + timedelta(days=7),
            "is_duplicate": False,
            "duplicate_of": None,
            "related_complaints": [],
            "related_work_ids": [],
            "ai_classification": {"category": category, "priority": "MEDIUM", "confidence": 0.9},
            "created_at": created,
            "updated_at": created,
        }
        batch.set(db.collection("complaints").document(complaint_id), doc)
    logger.info(f"Seeded {count} complaints")


def seed_work_orders(batch, count=80):
    logger.info(f"Seeding {count} work orders...")
    for i in range(count):
        road = random.choice(ROADS)
        contractor = random.choice(CONTRACTORS)
        work_id = f"PMC-RW-{datetime.now().year}-{i + 1:05d}"
        start = datetime.now(timezone.utc) - timedelta(days=random.randint(30, 120))
        completion = start + timedelta(days=random.randint(5, 30))
        warranty_end = completion + timedelta(days=365)

        doc = {
            "work_id": work_id,
            "type": "ROAD_RESURFACING",
            "road_name": road["name"],
            "location": {"lat": road["lat"], "lng": road["lng"], "road_name": road["name"], "ward": road["ward"], "geohash": encode_geohash(road["lat"], road["lng"], 7)},
            "contractor_id": f"CONT-{i}",
            "contractor_name": contractor["name"],
            "sanctioned_amount": random.randint(500000, 2000000),
            "dates": {
                "work_order_date": start.isoformat(),
                "planned_start": start.isoformat(),
                "actual_start": start.isoformat(),
                "planned_completion": completion.isoformat(),
                "actual_completion": completion.isoformat(),
                "warranty_start": completion.isoformat(),
                "warranty_end": warranty_end.isoformat(),
                "dlp_months": 12,
            },
            "status": random.choice(["PENDING", "COMPLETED", "FLAGGED"]),
            "before_photos": [],
            "after_photos": [],
            "ai_verification": None,
            "officer_review": None,
            "related_complaint_ids": [],
            "created_at": start,
            "updated_at": completion,
        }
        batch.set(db.collection("work_orders").document(work_id), doc)
    logger.info(f"Seeded {count} work orders")


def seed_permits(batch, count=40):
    logger.info(f"Seeding {count} excavation permits...")
    for i in range(count):
        road = random.choice(ROADS)
        permit_id = f"PMC-EXC-{datetime.now().year}-{i + 1:05d}"
        created = datetime.now(timezone.utc) - timedelta(days=random.randint(1, 60))

        doc = {
            "permit_id": permit_id,
            "requesting_department": random.choice(["WATER_SUPPLY", "ELECTRICAL", "DRAINAGE"]),
            "purpose": "Pipeline repair",
            "road_name": road["name"],
            "location": {"lat": road["lat"], "lng": road["lng"], "road_name": road["name"], "ward": road["ward"], "geohash": encode_geohash(road["lat"], road["lng"], 7)},
            "dates": {"application_date": created.isoformat(), "planned_start": (created + timedelta(days=5)).isoformat(), "planned_end": (created + timedelta(days=10)).isoformat(), "restoration_deadline": (created + timedelta(days=15)).isoformat()},
            "status": random.choice(["SUBMITTED", "CONFLICT_DETECTED", "APPROVED"]),
            "conflicts": [],
            "ai_analysis": None,
            "officer_decision": None,
            "created_at": created,
        }
        batch.set(db.collection("excavation_permits").document(permit_id), doc)
    logger.info(f"Seeded {count} permits")


def seed_contractors(batch, count=15):
    logger.info(f"Seeding {count} contractors...")
    for i, c in enumerate(CONTRACTORS[:count]):
        contractor_id = f"CONT-PMC-2023-{i + 1:03d}"
        perf = {
            "total_works": random.randint(10, 30),
            "completed": random.randint(8, 25),
            "in_progress": random.randint(0, 5),
            "delayed": random.randint(0, 3),
            "total_value": random.randint(10000000, 50000000),
            "avg_delay_days": round(random.uniform(2, 15), 1),
            "warranty_claims": random.randint(1, 6),
            "repeat_repair_rate": c["repeat_rate"],
            "sla_compliance_rate": round(random.uniform(0.7, 0.95), 2),
            "ai_flag_rate": round(random.uniform(0.05, 0.25), 2),
            "overall_score": round(random.uniform(50, 90), 1),
        }
        doc = {
            "contractor_id": contractor_id,
            "name": c["name"],
            "registration_no": c["reg"],
            "category": "CLASS_A",
            "specialization": ["ROAD_CONSTRUCTION", "ROAD_RESURFACING"],
            "contact_phone": f"+919890{random.randint(100000, 999999)}",
            "performance": perf,
            "active_warranties": [],
        }
        batch.set(db.collection("contractors").document(contractor_id), doc)
    logger.info(f"Seeded {count} contractors")


def seed_metro_and_parking(batch):
    logger.info("Seeding Pune Metro stations & Smart Parking demo data...")
    for s in build_metro_stations():
        batch.set(db.collection("metro_stations").document(s["station_id"]), s)
    for p in build_station_profiles():
        batch.set(db.collection("station_infra_profiles").document(p["profile_id"]), p)
    for park in build_parking_locations():
        batch.set(db.collection("parking_locations").document(park["parking_id"]), park)
    for sr in build_parking_status_reports():
        batch.set(db.collection("parking_status_reports").document(sr["status_report_id"]), sr)
    for obs in build_obstruction_reports():
        batch.set(db.collection("parking_obstruction_reports").document(obs["report_id"]), obs)
    for mc in build_linked_metro_complaints():
        batch.set(db.collection("complaints").document(mc["complaint_id"]), mc)
    for mw in build_linked_metro_work_orders():
        batch.set(db.collection("work_orders").document(mw["work_id"]), mw)
    rpt = build_linked_metro_audit_report()
    batch.set(db.collection("audit_reports").document(rpt["report_id"]), rpt)
    logger.info("Seeded Metro & Smart Parking synthetic demo collections")


def run():
    batch = db.batch()
    seed_complaints(batch, 150)
    seed_work_orders(batch, 80)
    seed_permits(batch, 40)
    seed_contractors(batch, 15)
    seed_metro_and_parking(batch)
    batch.commit()
    logger.info("All synthetic data seeded successfully")


if __name__ == "__main__":
    run()