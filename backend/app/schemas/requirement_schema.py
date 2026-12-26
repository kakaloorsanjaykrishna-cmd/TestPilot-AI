
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field


class RequirementCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str = Field(min_length=5)
    priority: str = "medium"


class RequirementResponse(BaseModel):
    id: int
    project_id: int
    title: str
    description: str
    priority: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
