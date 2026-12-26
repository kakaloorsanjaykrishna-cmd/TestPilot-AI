
from sqlalchemy.orm import Session

from app.database.models import TestReport


def create(db: Session, data: dict):
    report = TestReport(**data)

    db.add(report)
    db.commit()
    db.refresh(report)

    return report


def get_by_id(db: Session, report_id: int):
    return db.get(TestReport, report_id)


def get_by_execution(db: Session, execution_id: int):
    return (
        db.query(TestReport)
        .filter(TestReport.execution_id == execution_id)
        .order_by(TestReport.created_at.desc())
        .all()
    )
