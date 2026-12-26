
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.database.repositories import test_case_repository
from app.database.repositories import requirement_repository


def create_test_case(db: Session, test_data: dict):
    """Create a test case for an existing requirement."""

    requirement_id = test_data.get("requirement_id")

    requirement = requirement_repository.get_by_id(db, requirement_id)

    if not requirement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Requirement not found"
        )

    return test_case_repository.create(db, test_data)


def get_test_case(db: Session, test_case_id: int):
    """Retrieve a test case by ID."""

    test_case = test_case_repository.get_by_id(db, test_case_id)

    if not test_case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test case not found"
        )

    return test_case


def get_requirement_test_cases(db: Session, requirement_id: int):
    """Retrieve all test cases belonging to a requirement."""

    requirement = requirement_repository.get_by_id(db, requirement_id)

    if not requirement:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Requirement not found"
        )

    return test_case_repository.get_by_requirement(db, requirement_id)


def delete_test_case(db: Session, test_case_id: int):
    """Delete a test case."""

    test_case = test_case_repository.get_by_id(db, test_case_id)

    if not test_case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Test case not found"
        )

    test_case_repository.delete(db, test_case)

    return {
        "success": True,
        "message": "Test case deleted successfully"
    }
