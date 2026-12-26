
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.report_schema import ReportResponse
from app.services import report_service


router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)


@router.post(
    "/executions/{execution_id}/generate",
    response_model=ReportResponse,
    status_code=201
)
def generate_execution_report(
    execution_id: int,
    db: Session = Depends(get_db)
):
    return report_service.generate_execution_report(
        db,
        execution_id
    )


@router.get(
    "/executions/{execution_id}",
    response_model=list[ReportResponse]
)
def get_execution_reports(
    execution_id: int,
    db: Session = Depends(get_db)
):
    return report_service.get_execution_reports(
        db,
        execution_id
    )


@router.get("/{report_id}/download")
def download_report(
    report_id: int,
    db: Session = Depends(get_db)
):
    report = report_service.get_report(db, report_id)

    report_path = Path(report.file_path)

    if not report_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Report file not found"
        )

    return FileResponse(
        path=report_path,
        media_type="text/html",
        filename=report_path.name
    )


@router.get(
    "/{report_id}",
    response_model=ReportResponse
)
def get_report(
    report_id: int,
    db: Session = Depends(get_db)
):
    return report_service.get_report(db, report_id)
