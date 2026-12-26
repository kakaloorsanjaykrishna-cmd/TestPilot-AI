
from typing import TypedDict, Optional, Any


class FailureAnalysisState(TypedDict):

    # Test information
    test_result_id: int
    test_title: str
    test_status: str

    # Failure information
    error_message: str
    actual_result: str
    expected_result: str

    # Browser evidence
    page_url: Optional[str]
    page_title: Optional[str]
    page_content: Optional[str]
    failed_step: Optional[str]
    screenshot_path: Optional[str]
    captured_at: Optional[str]

    # Complete evidence dictionary
    browser_evidence: Optional[dict[str, Any]]

    # Analysis output
    failure_category: Optional[str]
    root_cause: Optional[str]
    suggested_fix: Optional[str]
    confidence_score: Optional[float]

    # Analysis status
    analysis_status: str
    analysis_error: Optional[str]
