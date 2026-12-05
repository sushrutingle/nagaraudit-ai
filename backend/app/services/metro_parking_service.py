import uuid
from datetime import datetime, timezone
from app.core.logging import logger
from app.services.firestore_service import FirestoreService
from app.services.gemini_service import gemini_service
from app.services.storage_service import storage_service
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


class MetroParkingService:
    """Service layer managing Pune Metro Station Passports and Smart Parking Intelligence."""

    def __init__(self):
        self._seeded_firestore = False
        self._mem = {
            "metro_stations": {s["station_id"]: s for s in build_metro_stations()},
            "station_infra_profiles": {p["station_id"]: p for p in build_station_profiles()},
            "parking_locations": {p["parking_id"]: p for p in build_parking_locations()},
            "parking_status_reports": {r["status_report_id"]: r for r in build_parking_status_reports()},
            "parking_obstruction_reports": {r["report_id"]: r for r in build_obstruction_reports()},
            "complaints": {c["complaint_id"]: c for c in build_linked_metro_complaints()},
            "work_orders": {w["work_id"]: w for w in build_linked_metro_work_orders()},
            "audit_reports": {},
        }
        demo_rpt = build_linked_metro_audit_report()
        self._mem["audit_reports"][demo_rpt["report_id"]] = demo_rpt

    def _fs_list(self, collection: str, limit: int = 500) -> list[dict]:
        try:
            docs = FirestoreService.query_collection(collection, limit=limit)
            if docs:
                return docs
        except Exception as e:
            logger.warning(f"Firestore read fallback for {collection}: {str(e)}")
        return list(self._mem.get(collection, {}).values())

    def _fs_get(self, collection: str, doc_id: str) -> dict | None:
        try:
            doc = FirestoreService.get_document(collection, doc_id)
            if doc:
                return doc
        except Exception as e:
            logger.warning(f"Firestore get fallback for {collection}/{doc_id}: {str(e)}")
        return self._mem.get(collection, {}).get(doc_id)

    def _fs_set(self, collection: str, doc_id: str, data: dict) -> dict:
        self._mem.setdefault(collection, {})[doc_id] = data
        try:
            FirestoreService.create_document(collection, doc_id, data)
        except Exception as e:
            logger.warning(f"Firestore write skipped for {collection}/{doc_id}: {str(e)}")
        return data

    def _fs_update(self, collection: str, doc_id: str, updates: dict) -> dict:
        if doc_id in self._mem.get(collection, {}):
            self._mem[collection][doc_id].update(updates)
        try:
            FirestoreService.update_document(collection, doc_id, updates)
        except Exception as e:
            logger.warning(f"Firestore update skipped for {collection}/{doc_id}: {str(e)}")
        return updates

    def _safe_audit(self, user_id: str, action: str, resource_type: str, resource_id: str, details: dict = None):
        try:
            FirestoreService.log_audit(user_id, action, resource_type, resource_id, details or {})
        except Exception as e:
            logger.warning(f"Audit log skipped for {action}/{resource_id}: {str(e)}")

    def seed_demo_to_firestore(self) -> dict:
        counts = {}
        for collection, items_dict in self._mem.items():
            written = 0
            for doc_id, doc in items_dict.items():
                try:
                    FirestoreService.create_document(collection, doc_id, doc)
                    written += 1
                except Exception as e:
                    logger.warning(f"Seed skipped {collection}/{doc_id}: {str(e)}")
            counts[collection] = written
        self._seeded_firestore = True
        return {"seeded": counts, "is_synthetic_demo": True}

    def ensure_initialized(self):
        if self._seeded_firestore:
            return
        try:
            existing = FirestoreService.query_collection("metro_stations", limit=1)
            if not existing:
                self.seed_demo_to_firestore()
            else:
                self._seeded_firestore = True
        except Exception as e:
            logger.warning(f"Using in-memory Metro/Parking demo data: {str(e)}")
            self._seeded_firestore = True

    def list_stations(self) -> list[dict]:
        self.ensure_initialized()
        stations = self._fs_list("metro_stations", limit=50)
        profiles = {p["station_id"]: p for p in self._fs_list("station_infra_profiles", limit=50)}
        parking_all = self._fs_list("parking_locations", limit=200)
        obstructions_all = self._fs_list("parking_obstruction_reports", limit=500)

        enriched = []
        for s in stations:
            sid = s["station_id"]
            prof = profiles.get(sid, {})
            station_parking = [p for p in parking_all if p.get("station_id") == sid]
            station_obs = [o for o in obstructions_all if o.get("station_id") == sid]
            enriched.append({
                **s,
                "counts": prof.get("counts", {"open": 0, "resolved": 0, "verification_pending": 0}),
                "parking_count": len(station_parking),
                "obstruction_reports_count": len(station_obs),
                "data_provenance": prof.get("data_provenance", "NOT_VERIFIED"),
            })
        return enriched

    def get_station_passport(self, station_id: str) -> dict | None:
        self.ensure_initialized()
        station = self._fs_get("metro_stations", station_id)
        if not station:
            return None

        profile = self._fs_get("station_infra_profiles", station_id) or {}
        parking = [p for p in self._fs_list("parking_locations", limit=200) if p.get("station_id") == station_id]
        obstructions = [o for o in self._fs_list("parking_obstruction_reports", limit=500) if o.get("station_id") == station_id]
        complaints = [c for c in self._fs_list("complaints", limit=500) if c.get("station_id") == station_id]
        work_orders = [w for w in self._fs_list("work_orders", limit=200) if w.get("station_id") == station_id]
        audit_reports = [r for r in self._fs_list("audit_reports", limit=200) if r.get("station_id") == station_id]
        clusters = self.get_recurring_clusters(station_id=station_id)

        return {
            "station": station,
            "profile": profile,
            "parking_locations": parking,
            "obstruction_reports": obstructions,
            "complaints": complaints,
            "work_orders": work_orders,
            "audit_reports": audit_reports,
            "recurring_clusters": clusters,
        }

    async def refresh_station_summary(self, station_id: str) -> dict | None:
        passport = self.get_station_passport(station_id)
        if not passport:
            return None

        ai_summary = await gemini_service.summarize_station_infrastructure(
            station_data=passport["station"],
            profile_data=passport["profile"],
            complaints=passport["complaints"],
            obstruction_reports=passport["obstruction_reports"],
            language="both",
        )
        updates = {
            "ai_summary_en": ai_summary.get("summary_en"),
            "ai_summary_mr": ai_summary.get("summary_mr"),
            "updated_at": datetime.now(timezone.utc).isoformat(),
        }
        self._fs_update("station_infra_profiles", station_id, updates)
        return ai_summary

    def create_station_complaint(self, station_id: str, payload: dict, user: dict) -> dict | None:
        self.ensure_initialized()
        station = self._fs_get("metro_stations", station_id)
        if not station:
            return None

        now = datetime.now(timezone.utc).isoformat()
        complaint_id = f"PMC-GR-{datetime.now().year}-{uuid.uuid4().hex[:6].upper()}"
        loc = dict(station.get("location", {}))
        if payload.get("road_name"):
            loc["road_name"] = payload["road_name"]
            loc["address"] = f"{payload['road_name']}, near {station['name']} Metro Station, Pune"

        doc = {
            "complaint_id": complaint_id,
            "category": payload.get("category", "FOOTPATH_DAMAGED"),
            "subcategory": "METRO_STATION_ACCESS",
            "description": payload.get("description", ""),
            "priority": payload.get("priority", "MEDIUM"),
            "status": "OPEN",
            "location": loc,
            "citizen": {
                "uid": user.get("uid", "passenger-demo"),
                "name": user.get("name", "Metro Passenger"),
                "phone": user.get("phone"),
            },
            "photos": [storage_service.get_image_url(p) for p in payload.get("photo_urls", [])],
            "assigned_department": "ROAD_DEPT",
            "station_id": station_id,
            "is_synthetic": False,
            "data_provenance": "USER_SUBMITTED",
            "created_at": now,
            "updated_at": now,
        }
        self._fs_set("complaints", complaint_id, doc)

        profile = self._fs_get("station_infra_profiles", station_id)
        if profile:
            counts = dict(profile.get("counts", {"open": 0, "resolved": 0, "verification_pending": 0}))
            counts["open"] = counts.get("open", 0) + 1
            linked = list(profile.get("linked_complaint_ids", []))
            linked.append(complaint_id)
            self._fs_update("station_infra_profiles", station_id, {
                "counts": counts,
                "linked_complaint_ids": linked,
                "data_provenance": "MIXED_LIVE_AND_DEMO" if profile.get("is_synthetic") else "USER_SUBMITTED",
            })

        self._safe_audit(user.get("uid", "passenger-demo"), "CREATE_STATION_COMPLAINT", "complaint", complaint_id, {"station_id": station_id})
        return doc

    def list_parking_locations(self, station_id: str | None = None) -> list[dict]:
        self.ensure_initialized()
        locations = self._fs_list("parking_locations", limit=200)
        if station_id:
            locations = [p for p in locations if p.get("station_id") == station_id]
        return locations

    def list_parking_status_reports(self, parking_id: str | None = None, station_id: str | None = None) -> list[dict]:
        self.ensure_initialized()
        reports = self._fs_list("parking_status_reports", limit=300)
        if parking_id:
            reports = [r for r in reports if r.get("parking_id") == parking_id]
        if station_id:
            reports = [r for r in reports if r.get("station_id") == station_id]
        reports.sort(key=lambda r: str(r.get("created_at", "")), reverse=True)
        return reports

    def submit_parking_status(self, parking_id: str, station_id: str, reported_status: str, note: str | None, user: dict) -> dict | None:
        self.ensure_initialized()
        parking = self._fs_get("parking_locations", parking_id)
        if not parking:
            return None

        now = datetime.now(timezone.utc).isoformat()
        report_id = f"PSTAT-{uuid.uuid4().hex[:8].upper()}"
        reporter_name = user.get("name") or "Passenger"

        report_doc = {
            "status_report_id": report_id,
            "parking_id": parking_id,
            "station_id": station_id or parking.get("station_id"),
            "reported_status": reported_status,
            "reported_by_uid": user.get("uid", "passenger-demo"),
            "reported_by_name": reporter_name,
            "note": note,
            "verification_status": "USER_SUBMITTED",
            "is_synthetic": False,
            "created_at": now,
        }
        self._fs_set("parking_status_reports", report_id, report_doc)

        self._fs_update("parking_locations", parking_id, {
            "availability_status": reported_status,
            "last_updated": now,
            "last_updated_by": reporter_name,
            "is_verified_source": False,
            "data_provenance": "USER_SUBMITTED",
        })

        self._safe_audit(user.get("uid", "passenger-demo"), "UPDATE_PARKING_STATUS", "parking_location", parking_id, {"status": reported_status})
        return {"report": report_doc, "parking": self._fs_get("parking_locations", parking_id)}

    async def submit_obstruction_report(
        self,
        station_id: str,
        description: str,
        image_bytes: bytes,
        content_type: str,
        parking_id: str | None = None,
        address: str | None = None,
        road_name: str | None = None,
        lat: float | None = None,
        lng: float | None = None,
        user: dict | None = None,
    ) -> dict | None:
        self.ensure_initialized()
        station = self._fs_get("metro_stations", station_id)
        if not station:
            return None

        user = user or {"uid": "passenger-demo", "name": "Metro Passenger"}
        now = datetime.now(timezone.utc).isoformat()
        report_id = f"OBS-{uuid.uuid4().hex[:8].upper()}"

        # 1. Upload photograph to Cloudinary (never GCS)
        photo_url = None
        cloudinary_status = "uploaded"
        try:
            photo_url = storage_service.upload_file(
                image_bytes,
                f"metro/obstructions/{station_id}/{report_id}",
                content_type or "image/jpeg",
            )
        except Exception as e:
            cloudinary_status = f"skipped: {str(e)}"
            logger.warning(f"Cloudinary upload skipped during obstruction report: {str(e)}")

        # 2. Run Gemini multimodal analysis
        station_loc = station.get("location", {})
        use_lat = lat if lat is not None else station_loc.get("lat", 18.5071)
        use_lng = lng if lng is not None else station_loc.get("lng", 73.8052)
        loc_label = address or f"Near {station['name']} Metro Station"

        ai_analysis = await gemini_service.analyze_parking_obstruction(
            image_bytes=image_bytes,
            mime_type=content_type or "image/jpeg",
            station_name=station["name"],
            description=description,
            location_label=loc_label,
        )
        ai_analysis["recommended_human_review_status"] = "NEEDS_HUMAN_VERIFICATION"

        issue_cat = ai_analysis.get("issue_category", "FOOTPATH_OBSTRUCTION")
        cluster_key = f"{station_id}::{issue_cat}"

        # 3. Link to municipal complaint workflow
        complaint_id = f"PMC-GR-{datetime.now().year}-{uuid.uuid4().hex[:6].upper()}"
        complaint_doc = {
            "complaint_id": complaint_id,
            "category": "FOOTPATH_DAMAGED" if ai_analysis.get("footpath_obstruction_visible") else "OTHER",
            "subcategory": issue_cat,
            "description": description or ai_analysis.get("structured_description_en", ""),
            "priority": "HIGH" if ai_analysis.get("pedestrian_access_blocked") else "MEDIUM",
            "status": "OPEN",
            "location": {
                "lat": use_lat,
                "lng": use_lng,
                "address": loc_label,
                "road_name": road_name or (station.get("nearby_access_roads") or [station["name"]])[0],
                "ward": station_loc.get("ward"),
                "geohash": encode_geohash(use_lat, use_lng, 7),
            },
            "citizen": {"uid": user.get("uid", "passenger-demo"), "name": user.get("name", "Metro Passenger")},
            "photos": [photo_url] if photo_url else [],
            "assigned_department": "ROAD_DEPT",
            "station_id": station_id,
            "parking_id": parking_id,
            "ai_classification": {
                "category": issue_cat,
                "priority": "HIGH" if ai_analysis.get("pedestrian_access_blocked") else "MEDIUM",
                "confidence": float(ai_analysis.get("confidence", 0.7)),
            },
            "is_synthetic": False,
            "data_provenance": "USER_SUBMITTED",
            "created_at": now,
            "updated_at": now,
        }
        self._fs_set("complaints", complaint_id, complaint_doc)

        # 4. Save obstruction report
        report_doc = {
            "report_id": report_id,
            "station_id": station_id,
            "parking_id": parking_id,
            "location": complaint_doc["location"],
            "description": description,
            "photo_urls": [photo_url] if photo_url else [],
            "cloudinary_status": cloudinary_status,
            "ai_analysis": ai_analysis,
            "human_review_status": "PENDING_HUMAN_REVIEW",
            "linked_complaint_id": complaint_id,
            "linked_audit_report_id": None,
            "cluster_key": cluster_key,
            "is_synthetic": False,
            "data_provenance": "USER_SUBMITTED",
            "created_at": now,
            "updated_at": now,
        }
        self._fs_set("parking_obstruction_reports", report_id, report_doc)

        # 5. Update station infra profile counters
        profile = self._fs_get("station_infra_profiles", station_id)
        if profile:
            counts = dict(profile.get("counts", {"open": 0, "resolved": 0, "verification_pending": 0}))
            counts["open"] = counts.get("open", 0) + 1
            counts["verification_pending"] = counts.get("verification_pending", 0) + 1
            linked = list(profile.get("linked_complaint_ids", []))
            linked.append(complaint_id)
            self._fs_update("station_infra_profiles", station_id, {
                "counts": counts,
                "linked_complaint_ids": linked,
                "data_provenance": "MIXED_LIVE_AND_DEMO" if profile.get("is_synthetic") else "USER_SUBMITTED",
            })

        self._safe_audit(user.get("uid", "passenger-demo"), "REPORT_PARKING_OBSTRUCTION", "parking_obstruction_report", report_id, {"station_id": station_id, "cluster_key": cluster_key})
        return report_doc

    def list_obstruction_reports(self, station_id: str | None = None) -> list[dict]:
        self.ensure_initialized()
        reports = self._fs_list("parking_obstruction_reports", limit=500)
        if station_id:
            reports = [r for r in reports if r.get("station_id") == station_id]
        reports.sort(key=lambda r: str(r.get("created_at", "")), reverse=True)
        return reports

    def get_recurring_clusters(self, station_id: str | None = None) -> list[dict]:
        self.ensure_initialized()
        reports = self.list_obstruction_reports(station_id=station_id)
        stations = {s["station_id"]: s for s in self._fs_list("metro_stations", limit=50)}

        grouped: dict[str, list[dict]] = {}
        for r in reports:
            key = r.get("cluster_key") or f"{r.get('station_id')}::{(r.get('ai_analysis') or {}).get('issue_category', 'OTHER')}"
            grouped.setdefault(key, []).append(r)

        clusters = []
        for key, items in grouped.items():
            sid = items[0].get("station_id")
            station_info = stations.get(sid, {})
            issue_cat = (items[0].get("ai_analysis") or {}).get("issue_category", "FOOTPATH_OBSTRUCTION")
            pedestrian_blocked_count = sum(
                1 for x in items if (x.get("ai_analysis") or {}).get("pedestrian_access_blocked") or (x.get("ai_analysis") or {}).get("footpath_obstruction_visible")
            )
            audit_ids = sorted({x.get("linked_audit_report_id") for x in items if x.get("linked_audit_report_id")})
            complaint_ids = [x.get("linked_complaint_id") for x in items if x.get("linked_complaint_id")]
            is_synthetic_only = all(x.get("is_synthetic") for x in items)

            clusters.append({
                "cluster_key": key,
                "station_id": sid,
                "station_name": station_info.get("name", sid),
                "station_name_mr": station_info.get("name_mr", sid),
                "issue_category": issue_cat,
                "report_count": len(items),
                "is_recurring": len(items) >= 2,
                "pedestrian_obstruction_count": pedestrian_blocked_count,
                "pending_human_review_count": sum(1 for x in items if x.get("human_review_status") == "PENDING_HUMAN_REVIEW"),
                "confirmed_count": sum(1 for x in items if x.get("human_review_status") == "CONFIRMED_BY_OFFICER"),
                "linked_complaint_ids": complaint_ids,
                "linked_audit_report_ids": audit_ids,
                "sample_address": (items[0].get("location") or {}).get("address"),
                "report_ids": [x.get("report_id") for x in items],
                "is_synthetic": is_synthetic_only,
                "data_provenance": "SYNTHETIC_DEMO" if is_synthetic_only else "USER_SUBMITTED",
            })

        clusters.sort(key=lambda c: (c["report_count"], c["pedestrian_obstruction_count"]), reverse=True)
        return clusters

    async def review_obstruction_report(
        self,
        report_id: str,
        decision: str,
        remarks: str = "",
        generate_audit: bool = False,
        reviewer: dict | None = None,
    ) -> dict | None:
        self.ensure_initialized()
        report = self._fs_get("parking_obstruction_reports", report_id)
        if not report:
            return None

        reviewer = reviewer or {"uid": "officer-demo", "name": "Municipal Officer"}
        now = datetime.now(timezone.utc).isoformat()
        new_status = "CONFIRMED_BY_OFFICER" if decision == "confirm" else "DISMISSED"

        updates = {
            "human_review_status": new_status,
            "reviewed_by": reviewer.get("uid"),
            "reviewed_at": now,
            "review_remarks": remarks,
            "updated_at": now,
        }

        audit_report_doc = None
        if generate_audit and new_status == "CONFIRMED_BY_OFFICER":
            sid = report.get("station_id")
            station = self._fs_get("metro_stations", sid) or {"station_id": sid, "name": sid}
            cluster_reports = [
                r for r in self.list_obstruction_reports(station_id=sid)
                if r.get("cluster_key") == report.get("cluster_key")
            ]
            linked_complaints = [
                c for c in self._fs_list("complaints", limit=500)
                if c.get("station_id") == sid
            ]
            ai_report = await gemini_service.generate_metro_audit_report(
                station_data=station,
                obstruction_reports=cluster_reports or [report],
                linked_complaints=linked_complaints,
                language="both",
            )
            audit_id = f"RPT-METRO-{datetime.now().year}-{uuid.uuid4().hex[:5].upper()}"
            audit_report_doc = {
                "report_id": audit_id,
                "type": "Metro Access & Parking Obstruction Audit",
                "station_id": sid,
                "related_work_id": None,
                "related_complaint_ids": [r.get("linked_complaint_id") for r in (cluster_reports or [report]) if r.get("linked_complaint_id")],
                "summary_en": ai_report.get("summary_en", ""),
                "summary_mr": ai_report.get("summary_mr", ""),
                "findings": ai_report.get("findings", []),
                "recommendations": ai_report.get("recommendations", []),
                "generated_at": now,
                "generated_by": "GEMINI_AI",
                "review_status": "PENDING_HUMAN_REVIEW",
                "is_synthetic": False,
                "data_provenance": "USER_SUBMITTED",
            }
            self._fs_set("audit_reports", audit_id, audit_report_doc)
            updates["linked_audit_report_id"] = audit_id

        self._fs_update("parking_obstruction_reports", report_id, updates)
        self._safe_audit(reviewer.get("uid", "officer-demo"), "REVIEW_PARKING_OBSTRUCTION", "parking_obstruction_report", report_id, {"decision": new_status})
        return {"report": self._fs_get("parking_obstruction_reports", report_id), "audit_report": audit_report_doc}

    def get_dashboard_overview(self) -> dict:
        self.ensure_initialized()
        stations = self.list_stations()
        parking = self.list_parking_locations()
        obstructions = self.list_obstruction_reports()
        clusters = self.get_recurring_clusters()
        work_orders = [w for w in self._fs_list("work_orders", limit=200) if w.get("station_id")]
        audit_reports = [r for r in self._fs_list("audit_reports", limit=200) if r.get("station_id")]

        availability_counts = {
            "AVAILABLE": sum(1 for p in parking if p.get("availability_status") == "AVAILABLE"),
            "FULL": sum(1 for p in parking if p.get("availability_status") == "FULL"),
            "UNKNOWN": sum(1 for p in parking if p.get("availability_status") not in ("AVAILABLE", "FULL")),
        }
        review_counts = {
            "PENDING_HUMAN_REVIEW": sum(1 for o in obstructions if o.get("human_review_status") == "PENDING_HUMAN_REVIEW"),
            "CONFIRMED_BY_OFFICER": sum(1 for o in obstructions if o.get("human_review_status") == "CONFIRMED_BY_OFFICER"),
            "DISMISSED": sum(1 for o in obstructions if o.get("human_review_status") == "DISMISSED"),
        }
        station_trends = [
            {
                "station_id": s["station_id"],
                "name": s["name"],
                "name_mr": s.get("name_mr"),
                "open": s["counts"].get("open", 0),
                "resolved": s["counts"].get("resolved", 0),
                "verification_pending": s["counts"].get("verification_pending", 0),
                "obstruction_reports": s.get("obstruction_reports_count", 0),
                "parking_bays": s.get("parking_count", 0),
            }
            for s in stations
        ]

        return {
            "stations": stations,
            "parking_locations": parking,
            "obstruction_reports": obstructions,
            "recurring_clusters": clusters,
            "repair_history": work_orders,
            "audit_reports": audit_reports,
            "summary": {
                "total_stations": len(stations),
                "total_parking_bays": len(parking),
                "parking_availability": availability_counts,
                "total_obstruction_reports": len(obstructions),
                "recurring_cluster_count": sum(1 for c in clusters if c.get("is_recurring")),
                "verification_status": review_counts,
            },
            "station_trends": station_trends,
        }


metro_parking_service = MetroParkingService()

