
from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.schemas.test_schema import (
    TestCaseCreate,
    TestCaseResponse,
)
from app.services import test_case_service

router = APIRouter(
    prefix="/test-cases",
    tags=["Test Cases"]
)


@router.post(
    "/requirements/{requirement_id}",
    response_model=TestCaseResponse,
    status_code=status.HTTP_201_CREATED
)
def create_test_case(
    requirement_id: int,
    test_case: TestCaseCreate,
    db: Session = Depends(get_db)
):
    data = test_case.model_dump(mode="json")
    data["requirement_id"] = requirement_id

    return test_case_service.create_test_case(db, data)


@router.get(
    "/requirements/{requirement_id}",
    response_model=list[TestCaseResponse]
)
def get_requirement_test_cases(
    requirement_id: int,
    db: Session = Depends(get_db)
):
    return test_case_service.get_requirement_test_cases(
        db,
        requirement_id
    )


@router.get(
    "/{test_case_id}",
    response_model=TestCaseResponse
)
def get_test_case(
    test_case_id: int,
    db: Session = Depends(get_db)
):
    return test_case_service.get_test_case(db, test_case_id)


@router.delete("/{test_case_id}")
def delete_test_case(
    test_case_id: int,
    db: Session = Depends(get_db)
):
    return test_case_service.delete_test_case(
        db,
        test_case_id
    )
