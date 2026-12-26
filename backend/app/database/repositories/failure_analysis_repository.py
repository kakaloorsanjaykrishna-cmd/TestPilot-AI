
from sqlalchemy.orm import Session

from app.database.models import FailureAnalysis


def create(db: Session, data: dict):
    analysis = FailureAnalysis(**data)

    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return analysis


def get_by_id(db: Session, analysis_id: int):
    return db.get(FailureAnalysis, analysis_id)


def get_by_test_result(db: Session, test_result_id: int):
    return (
        db.query(FailureAnalysis)
        .filter(
            FailureAnalysis.test_result_id == test_result_id
        )
        .first()
    )


def get_all(db: Session):
    return (
        db.query(FailureAnalysis)
        .order_by(FailureAnalysis.created_at.desc())
        .all()
    )


def update(db: Session, analysis: FailureAnalysis, data: dict):
    for key, value in data.items():
        setattr(analysis, key, value)

    db.commit()
    db.refresh(analysis)

    return analysis
