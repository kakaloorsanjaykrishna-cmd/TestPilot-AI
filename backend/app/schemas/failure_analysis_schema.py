
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class FailureAnalysisResponse(BaseModel):
    id: int
    test_result_id: int

    failure_category: str | None = None
    severity: str | None = None

    root_cause: str | None = None
    suggested_fix: str | None = None

    severity_reason: str | None = None
    severity_recommendation: str | None = None

    confidence_score: float | None = None
    created_at: datetime

    model_config = ConfigDict(
        from_attributes=True
    )
