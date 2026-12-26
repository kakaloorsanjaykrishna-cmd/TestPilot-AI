
from datetime import datetime, timezone

from fastapi import APIRouter

router = APIRouter(
    prefix="/health",
    tags=["Health"]
)


@router.get("/")
def health_check():
    return {
        "success": True,
        "status": "healthy",
        "application": "TestPilot AI",
        "timestamp": datetime.now(timezone.utc).isoformat()
    }
