from google import genai
from app.core.config import settings
from app.core.logging import logger
import json


class GeminiService:
    def __init__(self):
        self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
        self.model = "gemini-2.5-flash"

    async def classify_complaint(self, description: str, photo_urls: list = None) -> dict:
        prompt = f"""Classify this municipal infrastructure complaint. Return JSON only.

Description: {description}

Return: {{"category": "ROAD_POTHOLE|ROAD_DAMAGE|DRAINAGE_BLOCKED|STREETLIGHT_BROKEN|FOOTPATH_DAMAGED|GARBAGE_MISSED|ILLEGAL_DUMPING|OTHER", "subcategory": "string", "priority": "LOW|MEDIUM|HIGH|CRITICAL", "confidence": 0.0-1.0}}"""

        try:
            response = self.client.models.generate_content(model=self.model, contents=prompt)
            result = json.loads(response.text)
            return result
        except Exception as e:
            logger.error(f"Gemini classification failed: {str(e)}")
            return {"category": "OTHER", "subcategory": None, "priority": "MEDIUM", "confidence": 0.5}

    async def verify_repair(self, before_photo_url: str, after_photo_url: str, work_context: dict) -> dict:
        prompt = f"""You are a municipal infrastructure inspection assistant.

Work details:
- Type: {work_context.get('type', 'unknown')}
- Road: {work_context.get('road_name', 'unknown')}
- Description: {work_context.get('description', 'unknown')}

Analyze before and after photos. Return JSON only:
{{"damage_still_visible": bool, "repair_quality": 1-5, "evidence_quality": 1-5, "findings": [string], "location_match": bool, "confidence": 0.0-1.0}}

Be conservative. When uncertain, flag for human review. Do NOT make accusations."""

        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=[prompt, before_photo_url, after_photo_url]
            )
            result = json.loads(response.text)
            return result
        except Exception as e:
            logger.error(f"Gemini repair verification failed: {str(e)}")
            return {"damage_still_visible": True, "repair_quality": 1, "evidence_quality": 1, "findings": ["AI verification failed"], "location_match": False, "confidence": 0.0}

    async def detect_conflicts(self, permit_data: dict, nearby_works: list) -> dict:
        prompt = f"""Analyze excavation permit conflicts. Return JSON only.

Permit: {permit_data}
Nearby works: {nearby_works}

Return: {{"conflicts": [{{"type": "WARRANTY_CONFLICT|RECENT_WORK|CONCURRENT_PERMIT|DRAINAGE_RISK", "severity": "HIGH|MEDIUM|LOW", "description": "string", "recommendation": "string"}}], "summary": "string", "recommendation": "string", "coordination_needed_with": [string]}}"""

        try:
            response = self.client.models.generate_content(model=self.model, contents=prompt)
            result = json.loads(response.text)
            return result
        except Exception as e:
            logger.error(f"Gemini conflict detection failed: {str(e)}")
            return {"conflicts": [], "summary": "Conflict detection failed", "recommendation": "Manual review required", "coordination_needed_with": []}

    async def generate_audit_report(self, complaint_data: dict, work_order_data: dict, verification_results: dict, contractor_data: dict, language: str = "both") -> dict:
        prompt = f"""Generate a bilingual audit report in English and Marathi.

Data:
Complaint: {complaint_data}
Work Order: {work_order_data}
Verification: {verification_results}
Contractor: {contractor_data}

Return JSON: {{"summary_en": "string", "summary_mr": "string", "findings": [{{"finding": "string", "severity": "LOW|MEDIUM|HIGH"}}], "recommendations": [string]}}"""

        try:
            response = self.client.models.generate_content(model=self.model, contents=prompt)
            result = json.loads(response.text)
            return result
        except Exception as e:
            logger.error(f"Gemini audit report generation failed: {str(e)}")
            return {"summary_en": "Report generation failed", "summary_mr": "रिपोर्ट तयार करण्यात अपयश", "findings": [], "recommendations": ["Manual review required"]}


gemini_service = GeminiService()