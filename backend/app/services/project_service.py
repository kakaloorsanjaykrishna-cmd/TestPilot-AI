
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.database.repositories import project_repository


def create_project(db: Session, project_data: dict):
    return project_repository.create(db, project_data)


def get_all_projects(db: Session):
    return project_repository.get_all(db)


def get_project(db: Session, project_id: int):
    project = project_repository.get_by_id(db, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project


def update_project(
    db: Session,
    project_id: int,
    update_data: dict
):
    project = get_project(db, project_id)

    return project_repository.update(
        db,
        project,
        update_data
    )


def delete_project(db: Session, project_id: int):
    project = get_project(db, project_id)

    project_repository.delete(db, project)

    return {"message": "Project deleted successfully"}
