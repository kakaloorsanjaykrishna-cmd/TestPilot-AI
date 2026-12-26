
from datetime import datetime
from pydantic import BaseModel, ConfigDict, Field, HttpUrl


class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    application_url: HttpUrl
    description: str | None = None


class ProjectUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    application_url: HttpUrl | None = None
    description: str | None = None
    status: str | None = None


class ProjectResponse(BaseModel):
    id: int
    name: str
    application_url: str
    description: str | None
    status: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
