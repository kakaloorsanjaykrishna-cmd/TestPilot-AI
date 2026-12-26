
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.failure_analysis_schema import FailureAnalysisResponse
from app.services import failure_analysis_service


router = APIRouter(
    prefix="/failure-analysis",
    tags=["AI Failure Analysis"]
)


@router.post(
    "/{test_result_id}",
    response_model=FailureAnalysisResponse
)
def analyze_test_failure(
    test_result_id: int,
    db: Session = Depends(get_db)
):
    return failure_analysis_service.analyze_test_failure(
        db,
        test_result_id
    )
