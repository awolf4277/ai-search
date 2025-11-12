# app/routes/health.py
from fastapi import APIRouter

router = APIRouter(tags=["health"])

@router.get("/health")
async def health_check():
    return {
        "ok": True,
        "service": "ai-search",
        "message": "minimal up"
    }

