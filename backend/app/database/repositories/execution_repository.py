
from sqlalchemy.orm import Session

from app.database.models import TestExecution


def create(db: Session, data: dict):
    execution = TestExecution(**data)

    db.add(execution)
    db.commit()
    db.refresh(execution)

    return execution


def get_by_id(db: Session, execution_id: int):
    return db.get(TestExecution, execution_id)


def get_by_project(db: Session, project_id: int):
    return (
        db.query(TestExecution)
        .filter(TestExecution.project_id == project_id)
        .order_by(TestExecution.created_at.desc())
        .all()
    )


def update(db: Session, execution: TestExecution, data: dict):
    for key, value in data.items():
        setattr(execution, key, value)

    db.commit()
    db.refresh(execution)

    return execution
