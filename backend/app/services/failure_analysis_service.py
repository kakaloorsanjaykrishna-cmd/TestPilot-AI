
from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.database.models import TestResult
from app.database.repositories import failure_analysis_repository

from app.agents.failure_analysis_agent import FailureAnalysisAgent
from app.agents.severity_assessment_agent import SeverityAssessmentAgent


# Initialize agents
agent = FailureAnalysisAgent()
severity_agent = SeverityAssessmentAgent()


def analyze_test_failure(
    db: Session,
    test_result_id: int
):
    """
    Analyze a failed test using:
    1. Browser evidence
    2. LangGraph failure analysis
    3. Severity assessment
    4. Severity reasoning and recommendations
    5. PostgreSQL persistence
    """

    test_result = db.get(TestResult, test_result_id)

    if not test_result:
        raise HTTPException(
            status_code=404,
            detail="Test result not found"
        )

    if test_result.status != "failed":
        raise HTTPException(
            status_code=400,
            detail="Failure analysis is only available for failed tests"
        )

    test_case = test_result.test_case

    if not test_case:
        raise HTTPException(
            status_code=404,
            detail="Associated test case not found"
        )

    evidence = test_result.browser_evidence or {}

    failure_data = {
        "test_result_id": test_result.id,
        "test_title": test_case.title,
        "test_status": test_result.status,

        "error_message": (
            test_result.error_message
            or evidence.get("error_message")
            or ""
        ),

        "actual_result": test_result.actual_result or "",
        "expected_result": test_case.expected_result or "",

        "page_url": evidence.get("page_url"),
        "page_title": evidence.get("page_title"),
        "page_content": evidence.get("page_content"),
        "failed_step": evidence.get("failed_step"),

        "screenshot_path": (
            test_result.screenshot_path
            or evidence.get("screenshot_path")
        ),

        "captured_at": evidence.get("captured_at"),
        "browser_evidence": evidence
    }

    try:
        # Run failure analysis agent
        analysis_result = agent.analyze(failure_data)

        if analysis_result.get("analysis_status") != "completed":
            raise RuntimeError(
                "Failure analysis did not complete successfully"
            )

        # Run severity assessment agent
        severity_data = {
            **failure_data,
            "failure_category": analysis_result.get(
                "failure_category"
            ),
            "test_priority": test_case.priority or "medium"
        }

        severity_result = severity_agent.assess(severity_data)

        # Prepare database record
        analysis_data = {
            "test_result_id": test_result.id,

            "failure_category": analysis_result.get(
                "failure_category"
            ),

            "severity": severity_result.get(
                "severity"
            ),

            "severity_reason": severity_result.get(
                "severity_reason"
            ),

            "severity_recommendation": severity_result.get(
                "severity_recommendation"
            ),

            "root_cause": analysis_result.get(
                "root_cause"
            ),

            "suggested_fix": analysis_result.get(
                "suggested_fix"
            ),

            "confidence_score": analysis_result.get(
                "confidence_score"
            )
        }

        # Check existing analysis
        existing_analysis = (
            failure_analysis_repository.get_by_test_result(
                db,
                test_result.id
            )
        )

        # Update or create
        if existing_analysis:
            saved_analysis = (
                failure_analysis_repository.update(
                    db,
                    existing_analysis,
                    analysis_data
                )
            )
        else:
            saved_analysis = (
                failure_analysis_repository.create(
                    db,
                    analysis_data
                )
            )

        return saved_analysis

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=502,
            detail=f"Failure analysis failed: {str(exc)}"
        ) from exc


# --------------------------------------------------
# GET ALL SAVED FAILURE ANALYSES
# --------------------------------------------------

def get_all_failure_analyses(db: Session):
    """
    Retrieve all previously saved failure analyses.
    Does not execute the AI agents again.
    """

    return failure_analysis_repository.get_all(db)
