
from datetime import datetime, timezone

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.database.models import Project, Requirement, TestCase
from app.database.repositories import (
    project_repository,
    execution_repository,
    test_result_repository,
)
from app.test_engine.test_runner import TestRunner


def create_execution(db: Session, execution_data: dict):

    project_id = execution_data.get("project_id")

    # --------------------------------------------------------
    # 1. Validate project
    # --------------------------------------------------------

    project = project_repository.get_by_id(db, project_id)

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    # --------------------------------------------------------
    # 2. Create execution record
    # --------------------------------------------------------

    execution_payload = {
        **execution_data,
        "status": "pending",
        "total_tests": 0,
        "passed_tests": 0,
        "failed_tests": 0
    }

    execution = execution_repository.create(
        db,
        execution_payload
    )

    try:

        # ----------------------------------------------------
        # 3. Mark execution as running
        # ----------------------------------------------------

        execution = execution_repository.update(
            db,
            execution,
            {
                "status": "running",
                "started_at": datetime.now(timezone.utc)
            }
        )

        # ----------------------------------------------------
        # 4. Retrieve project test cases
        # ----------------------------------------------------

        test_cases = (
            db.query(TestCase)
            .join(Requirement)
            .filter(Requirement.project_id == project_id)
            .order_by(TestCase.id.asc())
            .all()
        )

        runner = TestRunner(
            base_url=project.application_url
        )

        passed_tests = 0
        failed_tests = 0

        # ----------------------------------------------------
        # 5. Execute individual test cases
        # ----------------------------------------------------

        for test_case in test_cases:

            test_case_data = {
                "id": test_case.id,
                "test_id": test_case.id,
                "title": test_case.title,
                "description": test_case.description,
                "steps": test_case.steps,
                "expected_result": test_case.expected_result
            }

            result = runner.run_test(test_case_data)

            if result["status"] == "passed":
                passed_tests += 1
            else:
                failed_tests += 1

            # ------------------------------------------------
            # 6. Collect browser evidence
            # ------------------------------------------------

            screenshot_path = result.get("screenshot_path")

            browser_evidence = result.get("failure_evidence")

            # ------------------------------------------------
            # 7. Persist test result and browser evidence
            # ------------------------------------------------

            test_result_repository.create(
                db,
                {
                    "execution_id": execution.id,
                    "test_case_id": test_case.id,
                    "status": result["status"],

                    "actual_result": (
                        f"Final browser URL: {result['page_url']}"
                        if result.get("page_url")
                        else None
                    ),

                    "error_message": result.get("error"),

                    "duration_seconds": result.get(
                        "duration_seconds"
                    ),

                    "screenshot_path": screenshot_path,

                    "browser_evidence": browser_evidence
                }
            )

        # ----------------------------------------------------
        # 8. Complete execution
        # ----------------------------------------------------

        execution = execution_repository.update(
            db,
            execution,
            {
                "status": "completed",
                "total_tests": len(test_cases),
                "passed_tests": passed_tests,
                "failed_tests": failed_tests,
                "completed_at": datetime.now(timezone.utc)
            }
        )

        return execution

    except Exception:

        # ----------------------------------------------------
        # 9. Handle execution-level failure
        # ----------------------------------------------------

        db.rollback()

        execution = execution_repository.get_by_id(
            db,
            execution.id
        )

        if execution:
            execution_repository.update(
                db,
                execution,
                {
                    "status": "failed",
                    "completed_at": datetime.now(timezone.utc)
                }
            )

        raise


# ============================================================
# GET EXECUTION
# ============================================================

def get_execution(db: Session, execution_id: int):

    execution = execution_repository.get_by_id(
        db,
        execution_id
    )

    if not execution:
        raise HTTPException(
            status_code=404,
            detail="Execution not found"
        )

    return execution


# ============================================================
# GET PROJECT EXECUTIONS
# ============================================================

def get_project_executions(db: Session, project_id: int):

    project = project_repository.get_by_id(
        db,
        project_id
    )

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return execution_repository.get_by_project(
        db,
        project_id
    )


# ============================================================
# UPDATE EXECUTION
# ============================================================

def update_execution(
    db: Session,
    execution_id: int,
    update_data: dict
):

    execution = get_execution(
        db,
        execution_id
    )

    return execution_repository.update(
        db,
        execution,
        update_data
    )
