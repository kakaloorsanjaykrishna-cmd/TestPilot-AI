
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class TestCaseCreate(BaseModel):
    title: str
    description: str
    steps: list[str]
    expected_result: str
    priority: str = "medium"


class TestCaseResponse(BaseModel):
    id: int
    requirement_id: int
    title: str
    description: str
    steps: list[str]
    expected_result: str
    priority: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
