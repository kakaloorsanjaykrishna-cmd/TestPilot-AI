
from sqlalchemy.orm import Session

from app.database.models import TestResult


def create(db: Session, data: dict):
    result = TestResult(**data)

    db.add(result)
    db.commit()
    db.refresh(result)

    return result


def get_by_id(db: Session, result_id: int):
    return db.get(TestResult, result_id)


def get_by_execution(db: Session, execution_id: int):
    return (
        db.query(TestResult)
        .filter(TestResult.execution_id == execution_id)
        .order_by(TestResult.created_at.asc())
        .all()
    )
