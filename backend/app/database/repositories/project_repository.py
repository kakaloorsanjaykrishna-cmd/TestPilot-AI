
from sqlalchemy.orm import Session

from app.database.models import Project


def create(db: Session, data: dict):
    project = Project(**data)

    db.add(project)
    db.commit()
    db.refresh(project)

    return project


def get_all(db: Session):
    return (
        db.query(Project)
        .order_by(Project.created_at.desc())
        .all()
    )


def get_by_id(db: Session, project_id: int):
    return db.get(Project, project_id)


def update(db: Session, project: Project, data: dict):
    for key, value in data.items():
        setattr(project, key, value)

    db.commit()
    db.refresh(project)

    return project


def delete(db: Session, project: Project):
    db.delete(project)
    db.commit()
