
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class ExecutionCreate(BaseModel):
    project_id: int
    test_suite_name: str


class ExecutionResponse(BaseModel):
    id: int
    project_id: int
    status: str
    total_tests: int
    passed_tests: int
    failed_tests: int
    started_at: datetime | None
    completed_at: datetime | None

    model_config = ConfigDict(from_attributes=True)
