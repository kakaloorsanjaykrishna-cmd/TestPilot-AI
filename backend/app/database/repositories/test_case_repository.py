
from sqlalchemy.orm import Session

from app.database.models import TestCase


def create(db: Session, data: dict):
    test_case = TestCase(**data)

    db.add(test_case)
    db.commit()
    db.refresh(test_case)

    return test_case


def get_by_id(db: Session, test_case_id: int):
    return db.get(TestCase, test_case_id)


def get_by_requirement(db: Session, requirement_id: int):
    return (
        db.query(TestCase)
        .filter(TestCase.requirement_id == requirement_id)
        .order_by(TestCase.created_at.desc())
        .all()
    )


def delete(db: Session, test_case: TestCase):
    db.delete(test_case)
    db.commit()
