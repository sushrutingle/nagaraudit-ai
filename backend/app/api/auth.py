from fastapi import APIRouter, Depends, HTTPException, status, Request
from app.core.security import get_current_user
from app.core.audit import AuditLogger
from app.core.logging import logger

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register")
async def register(current_user: dict = Depends(get_current_user)):
    return {"uid": current_user["uid"], "email": current_user.get("email"), "message": "User authenticated"}


@router.post("/login")
async def login(current_user: dict = Depends(get_current_user)):
    return {"uid": current_user["uid"], "email": current_user.get("email"), "message": "Login successful"}


@router.get("/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user