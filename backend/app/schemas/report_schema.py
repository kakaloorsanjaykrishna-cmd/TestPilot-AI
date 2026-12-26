
from datetime import datetime
from pydantic import BaseModel, ConfigDict


class ReportResponse(BaseModel):
    id: int
    execution_id: int
    report_type: str
    file_path: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
