
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.database.repositories import (
    project_repository,
    requirement_repository
)


def create_requirement(db: Session, requirement_data: dict):
    project_id = requirement_data.get("project_id")

    project = project_repository.get_by_id(db, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Associated project not found"
        )

    return requirement_repository.create(db, requirement_data)


def get_requirement(db: Session, requirement_id: int):
    requirement = requirement_repository.get_by_id(
        db, requirement_id
    )

    if not requirement:
        raise HTTPException(
            status_code=404,
            detail="Requirement not found"
        )

    return requirement


def get_project_requirements(db: Session, project_id: int):
    project = project_repository.get_by_id(db, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return requirement_repository.get_by_project(db, project_id)


def delete_requirement(db: Session, requirement_id: int):
    requirement = get_requirement(db, requirement_id)

    requirement_repository.delete(db, requirement)

    return {"message": "Requirement deleted successfully"}
