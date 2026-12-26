
from fastapi import APIRouter, HTTPException

from app.database.connection import check_database_connection

router = APIRouter(
    prefix="/database",
    tags=["Database"]
)


@router.get("/health")
def database_health():
    connected = check_database_connection()

    if not connected:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )

    return {
        "success": True,
        "database": "PostgreSQL",
        "status": "connected"
    }
