
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.execution_schema import (
    ExecutionCreate,
    ExecutionResponse,
)
from app.services import execution_service

router = APIRouter(
    prefix="/executions",
    tags=["Test Executions"]
)


@router.post(
    "/",
    response_model=ExecutionResponse,
    status_code=status.HTTP_201_CREATED
)
def create_execution(
    execution: ExecutionCreate,
    db: Session = Depends(get_db)
):
    data = execution.model_dump(mode="json")

    return execution_service.create_execution(
        db,
        data
    )


@router.get(
    "/{execution_id}",
    response_model=ExecutionResponse
)
def get_execution(
    execution_id: int,
    db: Session = Depends(get_db)
):
    return execution_service.get_execution(
        db,
        execution_id
    )


@router.get(
    "/projects/{project_id}",
    response_model=list[ExecutionResponse]
)
def get_project_executions(
    project_id: int,
    db: Session = Depends(get_db)
):
    return execution_service.get_project_executions(
        db,
        project_id
    )
