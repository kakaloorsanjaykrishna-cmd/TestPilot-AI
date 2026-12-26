
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.requirement_schema import (
    RequirementCreate,
    RequirementResponse,
)
from app.services import requirement_service

router = APIRouter(
    prefix="/requirements",
    tags=["Requirements"]
)


@router.post(
    "/projects/{project_id}",
    response_model=RequirementResponse,
    status_code=status.HTTP_201_CREATED
)
def create_requirement(
    project_id: int,
    requirement: RequirementCreate,
    db: Session = Depends(get_db)
):
    data = requirement.model_dump(mode="json")
    data["project_id"] = project_id

    return requirement_service.create_requirement(db, data)


@router.get(
    "/projects/{project_id}",
    response_model=list[RequirementResponse]
)
def get_project_requirements(
    project_id: int,
    db: Session = Depends(get_db)
):
    return requirement_service.get_project_requirements(
        db,
        project_id
    )


@router.get(
    "/{requirement_id}",
    response_model=RequirementResponse
)
def get_requirement(
    requirement_id: int,
    db: Session = Depends(get_db)
):
    return requirement_service.get_requirement(
        db,
        requirement_id
    )


@router.delete("/{requirement_id}")
def delete_requirement(
    requirement_id: int,
    db: Session = Depends(get_db)
):
    return requirement_service.delete_requirement(
        db,
        requirement_id
    )
