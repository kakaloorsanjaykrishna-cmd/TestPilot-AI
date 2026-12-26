
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.project_schema import (
    ProjectCreate,
    ProjectUpdate,
    ProjectResponse,
)
from app.services import project_service

router = APIRouter(
    prefix="/projects",
    tags=["Projects"]
)


@router.post(
    "/",
    response_model=ProjectResponse,
    status_code=status.HTTP_201_CREATED
)
def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db)
):
    data = project.model_dump(mode="json")
    return project_service.create_project(db, data)


@router.get(
    "/",
    response_model=list[ProjectResponse]
)
def get_projects(db: Session = Depends(get_db)):
    return project_service.get_all_projects(db)


@router.get(
    "/{project_id}",
    response_model=ProjectResponse
)
def get_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    return project_service.get_project(db, project_id)


@router.put(
    "/{project_id}",
    response_model=ProjectResponse
)
def update_project(
    project_id: int,
    project: ProjectUpdate,
    db: Session = Depends(get_db)
):
    data = project.model_dump(
        mode="json",
        exclude_unset=True
    )

    return project_service.update_project(
        db,
        project_id,
        data
    )


@router.delete("/{project_id}")
def delete_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    return project_service.delete_project(db, project_id)
