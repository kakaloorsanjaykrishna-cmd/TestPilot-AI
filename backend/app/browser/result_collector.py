
from datetime import datetime, timezone
from time import perf_counter


class ResultCollector:

    def collect(
        self,
        test_case: dict,
        status: str,
        error: str | None = None,
        page_url: str | None = None
    ) -> dict:
        return {
            "test_id": test_case.get("test_id"),
            "title": test_case.get("title"),
            "status": status,
            "error": error,
            "page_url": page_url,
            "executed_at": datetime.now(
                timezone.utc
            ).isoformat(),
        }
