import io
import json
import re
import httpx
from PIL import Image
from google import genai
from google.genai import types
from app.core.config import settings
from app.core.logging import logger
from app.services.storage_service import storage_service


class GeminiService:
    def __init__(self):
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self.model = settings.GEMINI_MODEL

    @staticmethod
    def _parse_json_response(raw_text: str) -> dict:
        text = (raw_text or "").strip()
        fence_match = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
        if fence_match:
            text = fence_match.group(1).strip()
        return json.loads(text)

    async def _fetch_image_part(self, image_ref: str) -> types.Part:
        """Download an image from Cloudinary (URL or public_id) into a Gemini Part."""
        image_url = storage_service.get_image_url(image_ref)
        async with httpx.AsyncClient(timeout=20.0, follow_redirects=True) as client:
            response = await client.get(image_url)
            response.raise_for_status()
            image_bytes = response.content

        content_type = response.headers.get("content-type", "").split(";")[0].strip().lower()
        if not content_type.startswith("image/"):
            with Image.open(io.BytesIO(image_bytes)) as img:
                fmt = (img.format or "JPEG").lower()
            content_type = f"image/{'jpeg' if fmt == 'jpg' else fmt}"

        return types.Part.from_bytes(data=image_bytes, mime_type=content_type)

    async def classify_complaint(self, description: str, photo_urls: list = None) -> dict:
        prompt = f"""Classify this municipal infrastructure complaint. Return JSON only.

Description: {description}

Return: {{"category": "ROAD_POTHOLE|ROAD_DAMAGE|DRAINAGE_BLOCKED|STREETLIGHT_BROKEN|FOOTPATH_DAMAGED|GARBAGE_MISSED|ILLEGAL_DUMPING|OTHER", "subcategory": "string", "priority": "LOW|MEDIUM|HIGH|CRITICAL", "confidence": 0.0-1.0}}"""

        try:
            contents = [prompt]
            if photo_urls:
                for ref in photo_urls[:3]:
                    if ref:
                        try:
                            contents.append(await self._fetch_image_part(ref))
                        except Exception as img_err:
                            logger.warning(f"Skipping complaint photo during classification: {str(img_err)}")

            response = self.client.models.generate_content(
                model=self.model,
                contents=contents,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            return self._parse_json_response(response.text)
        except Exception as e:
            logger.error(f"Gemini classification failed: {str(e)}")
            return {"category": "OTHER", "subcategory": None, "priority": "MEDIUM", "confidence": 0.5}

    async def verify_repair(self, before_photo_url: str, after_photo_url: str, work_context: dict) -> dict:
        prompt = f"""You are a municipal infrastructure inspection assistant.

Work details:
- Type: {work_context.get('type', 'unknown')}
- Road: {work_context.get('road_name', 'unknown')}
- Description: {work_context.get('description', 'unknown')}

Analyze the attached BEFORE and AFTER photos (first image is BEFORE, second image is AFTER). Return JSON only:
{{"damage_still_visible": bool, "repair_quality": 1-5, "evidence_quality": 1-5, "findings": [string], "location_match": bool, "confidence": 0.0-1.0}}

Be conservative. When uncertain, flag for human review. Do NOT make accusations."""

        try:
            before_part = await self._fetch_image_part(before_photo_url)
            after_part = await self._fetch_image_part(after_photo_url)
            response = self.client.models.generate_content(
                model=self.model,
                contents=[prompt, before_part, after_part],
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            result = self._parse_json_response(response.text)
            result["recommended_human_review_status"] = "OFFICER_REVIEW_REQUIRED"
            return result
        except Exception as e:
            logger.error(f"Gemini repair verification failed: {str(e)}")
            return {
                "damage_still_visible": True,
                "repair_quality": 1,
                "evidence_quality": 1,
                "findings": ["AI verification failed"],
                "location_match": False,
                "confidence": 0.0,
                "recommended_human_review_status": "OFFICER_REVIEW_REQUIRED",
            }

    async def detect_conflicts(self, permit_data: dict, nearby_works: list) -> dict:
        prompt = f"""Analyze excavation permit conflicts. Return JSON only.

Permit: {permit_data}
Nearby works: {nearby_works}

Return: {{"conflicts": [{{"type": "WARRANTY_CONFLICT|RECENT_WORK|CONCURRENT_PERMIT|DRAINAGE_RISK", "severity": "HIGH|MEDIUM|LOW", "description": "string", "recommendation": "string"}}], "summary": "string", "recommendation": "string", "coordination_needed_with": [string]}}"""

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            return self._parse_json_response(response.text)
        except Exception as e:
            logger.error(f"Gemini conflict detection failed: {str(e)}")
            return {
                "conflicts": [],
                "summary": "Conflict detection failed",
                "recommendation": "Manual review required",
                "coordination_needed_with": [],
            }

    async def generate_audit_report(self, complaint_data: dict, work_order_data: dict, verification_results: dict, contractor_data: dict, language: str = "both") -> dict:
        prompt = f"""Generate a bilingual audit report in English and Marathi.

Data:
Complaint: {complaint_data}
Work Order: {work_order_data}
Verification: {verification_results}
Contractor: {contractor_data}

Return JSON: {{"summary_en": "string", "summary_mr": "string", "findings": [{{"finding": "string", "severity": "LOW|MEDIUM|HIGH"}}], "recommendations": [string]}}"""

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            return self._parse_json_response(response.text)
        except Exception as e:
            logger.error(f"Gemini audit report generation failed: {str(e)}")
            return {
                "summary_en": "Report generation failed",
                "summary_mr": "रिपोर्ट तयार करण्यात अपयश",
                "findings": [],
                "recommendations": ["Manual review required"],
            }

    async def transcribe_audio(self, audio_bytes: bytes, mime_type: str = "audio/webm", language: str = "auto") -> str:
        lang_map = {
            "auto": (
                "the exact language spoken by the user (if Marathi, write in natural Marathi Devanagari script; "
                "if Hindi, write in Hindi Devanagari script; if English, write in English; "
                "preserve mixed road/place names clearly)"
            ),
            "mr-IN": "Marathi (Devanagari script, e.g. 'कर्वे रोडवर मोठा खड्डा आहे')",
            "hi-IN": "Hindi (Devanagari script)",
            "en-IN": "English",
        }
        lang_instruction = lang_map.get(language, lang_map["auto"])
        prompt = (
            f"You are transcribing a citizen's municipal infrastructure complaint audio. "
            f"Transcribe accurately in {lang_instruction}. "
            'Return JSON only: {"transcript": "..."}. '
            'If there is no intelligible speech, return {"transcript": ""}.'
        )
        clean_mime = (mime_type or "audio/webm").split(";")[0].strip().lower()
        audio_part = types.Part.from_bytes(data=audio_bytes, mime_type=clean_mime)
        last_err = None
        for attempt in range(2):
            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=[prompt, audio_part],
                    config=types.GenerateContentConfig(response_mime_type="application/json"),
                )
                parsed = self._parse_json_response(response.text)
                return (parsed.get("transcript") or "").strip()
            except Exception as e:
                last_err = e
                if "503" in str(e) and attempt == 0:
                    import asyncio
                    await asyncio.sleep(0.8)
                    continue
                logger.error(f"Gemini audio transcription failed: {str(e)}")
                raise
        raise last_err

    async def analyze_complaint_image(
        self,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        selected_category: str = "",
        description: str = "",
    ) -> dict:
        from app.utils.image_processor import preprocess_image, validate_image

        processed_bytes = preprocess_image(image_bytes) if validate_image(image_bytes) else image_bytes
        clean_mime = "image/jpeg" if validate_image(image_bytes) else (mime_type or "image/jpeg").split(";")[0].strip().lower()

        prompt = f"""You are a municipal infrastructure inspection AI. Inspect the uploaded complaint photo carefully.

User selected category: {selected_category or "NONE"}
User description: {description or "NONE"}

Valid categories:
- POTHOLE (potholes, road cracks, broken asphalt)
- DRAINAGE (blocked drains, waterlogging, overflowing gutters/sewers)
- STREETLIGHT (broken/non-working/damaged streetlight pole)
- FOOTPATH (broken/damaged sidewalk/footpath/paver blocks)
- GARBAGE (overflowing bins, uncollected garbage pile)
- DUMPING (illegal dumping of construction debris or waste)
- OTHER (other civic infrastructure damage, or if NOT a civic issue)

Return JSON only with exact keys:
{{
  "is_infrastructure_issue": true/false,
  "detected_category": "POTHOLE|DRAINAGE|STREETLIGHT|FOOTPATH|GARBAGE|DUMPING|OTHER",
  "detected_label": "short 2-4 word English label of what is visible",
  "matches_selected_category": true/false,
  "suggested_priority": "LOW|MEDIUM|HIGH|CRITICAL",
  "confidence": 0.0-1.0,
  "summary_en": "1 concise sentence describing what is visible in the photo",
  "summary_mr": "1 concise Marathi sentence describing what is visible in the photo"
}}

Rules:
- If User selected category is NONE, set matches_selected_category to is_infrastructure_issue.
- If the photo does NOT show an infrastructure issue (e.g., indoor object, selfie, blank wall, unrelated photo), set is_infrastructure_issue to false and matches_selected_category to false."""

        image_part = types.Part.from_bytes(data=processed_bytes, mime_type=clean_mime)
        for attempt in range(2):
            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=[prompt, image_part],
                    config=types.GenerateContentConfig(response_mime_type="application/json"),
                )
                result = self._parse_json_response(response.text)
                if selected_category and selected_category != "NONE":
                    result["matches_selected_category"] = bool(
                        result.get("is_infrastructure_issue")
                        and result.get("detected_category") == selected_category
                    )
                return result
            except Exception as e:
                if "503" in str(e) and attempt == 0:
                    import asyncio
                    await asyncio.sleep(0.8)
                    continue
                logger.error(f"Gemini complaint image analysis failed: {str(e)}")
                raise

    async def analyze_parking_obstruction(
        self,
        image_bytes: bytes,
        mime_type: str = "image/jpeg",
        station_name: str = "",
        description: str = "",
        location_label: str = "",
    ) -> dict:
        from app.utils.image_processor import preprocess_image, validate_image

        is_valid = validate_image(image_bytes)
        processed_bytes = preprocess_image(image_bytes) if is_valid else image_bytes
        clean_mime = "image/jpeg" if is_valid else (mime_type or "image/jpeg").split(";")[0].strip().lower()

        prompt = f"""You are a municipal pedestrian-access & parking observation AI assistant for Pune Metro stations.

Context:
- Nearest Metro Station: {station_name or "Unknown"}
- Location / Access Road: {location_label or "Unknown"}
- Passenger Description: {description or "None provided"}

Inspect the attached photograph carefully.
CRITICAL POLICY:
- Describe ONLY what is objectively visible in the photograph.
- Do NOT declare any parking illegal or confirm a legal violation from a photograph alone (parking rules, signage, permits, or duration may not be visible).
- Always recommend human officer verification.

Return JSON only with exact keys:
{{
  "issue_category": "FOOTPATH_OBSTRUCTION|PEDESTRIAN_ACCESS_BLOCKED|METRO_ENTRY_BLOCKED|PARKING_OVERFLOW|ROAD_INFRASTRUCTURE_DAMAGE|UNCLEAR_EVIDENCE",
  "visible_observations": ["concise factual observation 1", "observation 2"],
  "visible_vehicles": ["two-wheeler" | "four-wheeler" | "auto-rickshaw" | "heavy_vehicle"],
  "footpath_obstruction_visible": true/false,
  "pedestrian_access_blocked": true/false,
  "evidence_limitations": ["e.g. Single still image cannot confirm parking duration or off-frame no-parking signage"],
  "recommended_human_review_status": "NEEDS_HUMAN_VERIFICATION",
  "structured_description_en": "2-sentence objective summary in English",
  "structured_description_mr": "2-sentence objective summary in Marathi (Devanagari)",
  "confidence": 0.0-1.0
}}"""

        image_part = types.Part.from_bytes(data=processed_bytes, mime_type=clean_mime)
        for attempt in range(2):
            try:
                response = self.client.models.generate_content(
                    model=self.model,
                    contents=[prompt, image_part],
                    config=types.GenerateContentConfig(response_mime_type="application/json"),
                )
                result = self._parse_json_response(response.text)
                result["recommended_human_review_status"] = "NEEDS_HUMAN_VERIFICATION"
                if not result.get("evidence_limitations"):
                    result["evidence_limitations"] = [
                        "Single photograph cannot confirm parking duration, official signage outside frame, or permit status."
                    ]
                return result
            except Exception as e:
                if "503" in str(e) and attempt == 0:
                    import asyncio
                    await asyncio.sleep(0.8)
                    continue
                logger.error(f"Gemini parking obstruction analysis failed: {str(e)}")
                return {
                    "issue_category": "UNCLEAR_EVIDENCE",
                    "visible_observations": ["Automated image analysis unavailable; manual inspection required."],
                    "visible_vehicles": [],
                    "footpath_obstruction_visible": False,
                    "pedestrian_access_blocked": False,
                    "evidence_limitations": ["AI service temporarily unavailable; human review required."],
                    "recommended_human_review_status": "NEEDS_HUMAN_VERIFICATION",
                    "structured_description_en": description or "Passenger-submitted parking obstruction report pending human verification.",
                    "structured_description_mr": "प्रवाशांनी नोंदवलेला पार्किंग अडथळा अहवाल अधिकारी पडताळणीसाठी प्रलंबित आहे.",
                    "confidence": 0.0,
                }

    async def summarize_station_infrastructure(
        self,
        station_data: dict,
        profile_data: dict,
        complaints: list,
        obstruction_reports: list,
        language: str = "both",
    ) -> dict:
        prompt = f"""You are a municipal infrastructure audit assistant summarizing Pune Metro station surroundings.
Only use the provided data. Do not invent field conditions that are marked UNKNOWN or NOT_VERIFIED. Always mark human review required.

Station: {station_data.get('name')} ({station_data.get('line')})
Profile: {profile_data}
Complaints count: {len(complaints)}
Parking obstruction reports count: {len(obstruction_reports)}

Return JSON only:
{{
  "issue_category": "STATION_INFRASTRUCTURE_SUMMARY",
  "visible_observations": ["key factual observation from provided records"],
  "evidence_limitations": ["limitations including whether records are synthetic demo or user-submitted"],
  "recommended_human_review_status": "OFFICER_REVIEW_REQUIRED",
  "summary_en": "concise English station infrastructure summary",
  "summary_mr": "concise Marathi (Devanagari) station infrastructure summary"
}}"""
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            result = self._parse_json_response(response.text)
            result["recommended_human_review_status"] = "OFFICER_REVIEW_REQUIRED"
            return result
        except Exception as e:
            logger.error(f"Gemini station summary failed: {str(e)}")
            return {
                "issue_category": "STATION_INFRASTRUCTURE_SUMMARY",
                "visible_observations": [f"Station {station_data.get('name')} has {len(complaints)} linked complaints and {len(obstruction_reports)} parking obstruction reports."],
                "evidence_limitations": ["Automated summary fallback used; review raw records for verification status."],
                "recommended_human_review_status": "OFFICER_REVIEW_REQUIRED",
                "summary_en": f"{station_data.get('name')} station profile tracks {len(complaints)} infrastructure complaints and {len(obstruction_reports)} parking reports.",
                "summary_mr": f"{station_data.get('name')} मेट्रो स्थानकाशी संबंधित {len(complaints)} पायाभूत तक्रारी व {len(obstruction_reports)} पार्किंग अहवाल नोंदवले आहेत.",
            }

    async def generate_metro_audit_report(
        self,
        station_data: dict,
        obstruction_reports: list,
        linked_complaints: list,
        language: str = "both",
    ) -> dict:
        prompt = f"""Generate a bilingual (English + Marathi) municipal infrastructure audit entry for a Pune Metro station cluster.
Do NOT declare legal violations autonomously; state that field officer verification is required.

Station: {station_data.get('name')}
Obstruction reports: {len(obstruction_reports)}
Linked complaints: {len(linked_complaints)}

Return JSON only:
{{
  "issue_category": "RECURRING_ACCESS_OBSTRUCTION",
  "visible_observations": ["string"],
  "evidence_limitations": ["string"],
  "recommended_human_review_status": "OFFICER_REVIEW_REQUIRED",
  "summary_en": "string",
  "summary_mr": "string",
  "findings": [{{"finding_en": "string", "finding_mr": "string", "severity": "LOW|MEDIUM|HIGH"}}],
  "recommendations": [{{"en": "string", "mr": "string"}}]
}}"""
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json"),
            )
            result = self._parse_json_response(response.text)
            result["recommended_human_review_status"] = "OFFICER_REVIEW_REQUIRED"
            return result
        except Exception as e:
            logger.error(f"Gemini metro audit report failed: {str(e)}")
            return {
                "issue_category": "RECURRING_ACCESS_OBSTRUCTION",
                "visible_observations": [f"Cluster of {len(obstruction_reports)} obstruction reports near {station_data.get('name')}."],
                "evidence_limitations": ["Requires municipal field officer verification before enforcement or civil work."],
                "recommended_human_review_status": "OFFICER_REVIEW_REQUIRED",
                "summary_en": f"Audit review triggered for recurring pedestrian-access obstruction reports near {station_data.get('name')} Metro Station.",
                "summary_mr": f"{station_data.get('name')} मेट्रो स्थानकाजवळील वारंवार होणाऱ्या पादचारी मार्ग अडथळ्यांसाठी लेखापरीक्षण तपासणी सुरू केली आहे.",
                "findings": [
                    {
                        "finding_en": f"{len(obstruction_reports)} citizen-submitted obstruction reports clustered around station access.",
                        "finding_mr": f"स्थानक प्रवेशद्वाराजवळ {len(obstruction_reports)} अडथळा अहवाल एकत्रित आढळले.",
                        "severity": "MEDIUM",
                    }
                ],
                "recommendations": [
                    {
                        "en": "Conduct joint PMC and traffic inspection to verify signage, bollard placement, and footpath clearance.",
                        "mr": "फलक, बोलार्ड्स आणि फूटपाथ मोकळा करण्यासाठी महापालिका व वाहतूक विभागाने संयुक्त तपासणी करावी.",
                    }
                ],
            }


gemini_service = GeminiService()
