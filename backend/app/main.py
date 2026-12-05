from fastapi import FastAPI, Request, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import logger
from app.core.rate_limit import rate_limit_middleware
from app.api import auth, complaints, work_orders, permits, dashboard, contractors, reports, photos, dpdp, metro, parking
from app.core.database import db as firestore_db
from app.services.storage_service import storage_service
from app.services.gemini_service import gemini_service
import os

app = FastAPI(title="NagarAudit AI API", version="1.0.0")

# CORS - restrict to production domain, allow localhost for dev
allowed_origins = [o.strip() for o in settings.ALLOWED_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.middleware("http")(rate_limit_middleware)

app.include_router(auth.router)
app.include_router(complaints.router)
app.include_router(work_orders.router)
app.include_router(permits.router)
app.include_router(dashboard.router)
app.include_router(contractors.router)
app.include_router(reports.router)
app.include_router(photos.router)
app.include_router(dpdp.router)
app.include_router(metro.router)
app.include_router(parking.router)


@app.on_event("startup")
async def validate_environment():
    """Validate required environment variables on startup."""
    required = [
        "GEMINI_API_KEY",
        "FIREBASE_PROJECT_ID",
        "FIREBASE_PRIVATE_KEY",
        "FIREBASE_CLIENT_EMAIL",
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET",
    ]
    missing = [r for r in required if not getattr(settings, r, None)]
    if missing:
        logger.error(f"Missing required environment variables: {missing}")
        raise RuntimeError(f"Missing required environment variables: {missing}")
    logger.info("Environment validation passed")


@app.get("/health")
async def health():
    """Health check with dependency verification."""
    deps = {}

    # Check Firestore
    try:
        firestore_db.collection("_health_check").limit(1).get()
        deps["firestore"] = "healthy"
    except Exception as e:
        deps["firestore"] = f"unhealthy: {str(e)}"

    # Check Cloudinary
    try:
        deps["cloudinary"] = "healthy" if storage_service.ping() else "unhealthy: ping failed"
    except Exception as e:
        deps["cloudinary"] = f"unhealthy: {str(e)}"

    # Check Gemini
    try:
        deps["gemini"] = "healthy" if settings.GEMINI_API_KEY else "unhealthy: missing API key"
    except Exception as e:
        deps["gemini"] = f"unhealthy: {str(e)}"

    all_healthy = all(v == "healthy" for v in deps.values())
    return {
        "status": "healthy" if all_healthy else "degraded",
        "service": "nagaraudit-api",
        "version": "1.0.0",
        "dependencies": deps,
    }


@app.get("/")
async def root():
    return {"message": "NagarAudit AI API", "version": "1.0.0", "docs": "/docs"}