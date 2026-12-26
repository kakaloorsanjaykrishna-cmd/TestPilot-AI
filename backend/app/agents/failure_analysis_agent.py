
from app.graph.failure_graph import failure_analysis_graph


class FailureAnalysisAgent:

    def __init__(self):
        self.graph = failure_analysis_graph

    def analyze(self, failure_data: dict) -> dict:
        """
        Execute the failure analysis LangGraph workflow.
        """

        initial_state = {
            "test_result_id": failure_data["test_result_id"],
            "test_title": failure_data["test_title"],
            "test_status": failure_data["test_status"],
            "error_message": failure_data.get("error_message") or "",
            "actual_result": failure_data.get("actual_result") or "",
            "expected_result": failure_data.get("expected_result") or "",

            "failure_category": None,
            "root_cause": None,
            "suggested_fix": None,
            "confidence_score": None,

            "analysis_status": "pending",
            "analysis_error": None
        }

        return self.graph.invoke(initial_state)
