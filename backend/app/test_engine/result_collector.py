
from datetime import datetime, timezone
from time import perf_counter


class ResultCollector:
    """
    Collects and summarizes test execution results.
    """

    def collect(
        self,
        test_case: dict,
        status: str,
        error: str | None = None,
        page_url: str | None = None,
        duration_seconds: float = 0.0
    ) -> dict:

        if status not in {"passed", "failed", "skipped"}:
            raise ValueError("Invalid test status")

        return {
            "test_id": test_case.get("test_id"),
            "title": test_case.get("title"),
            "status": status,
            "error": error,
            "page_url": page_url,
            "duration_seconds": round(duration_seconds, 3),
            "executed_at": datetime.now(
                timezone.utc
            ).isoformat()
        }

    @staticmethod
    def summarize(results: list[dict]) -> dict:
        total = len(results)

        passed = sum(
            result["status"] == "passed"
            for result in results
        )

        failed = sum(
            result["status"] == "failed"
            for result in results
        )

        skipped = sum(
            result["status"] == "skipped"
            for result in results
        )

        return {
            "total_tests": total,
            "passed_tests": passed,
            "failed_tests": failed,
            "skipped_tests": skipped,
            "success_rate": round(
                passed / total * 100, 2
            ) if total else 0.0
        }
