
from typing import Generator

from sqlalchemy.orm import Session

from app.database.connection import SessionLocal


def get_db() -> Generator[Session, None, None]:
    """
    Provides a database session to FastAPI endpoints.

    Opens a session for each request and closes it
    automatically after the request is completed.
    """
    db = SessionLocal()

    try:
        yield db
    finally:
        db.close()
