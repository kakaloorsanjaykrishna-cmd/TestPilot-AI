
from sqlalchemy.orm import Session

from app.database.models import Requirement


def create(db: Session, data: dict):
    requirement = Requirement(**data)

    db.add(requirement)
    db.commit()
    db.refresh(requirement)

    return requirement


def get_by_id(db: Session, requirement_id: int):
    return db.get(Requirement, requirement_id)


def get_by_project(db: Session, project_id: int):
    return (
        db.query(Requirement)
        .filter(Requirement.project_id == project_id)
        .order_by(Requirement.created_at.desc())
        .all()
    )


def delete(db: Session, requirement: Requirement):
    db.delete(requirement)
    db.commit()
