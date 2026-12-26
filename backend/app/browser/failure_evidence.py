
from pathlib import Path
from datetime import datetime, timezone

from playwright.sync_api import Page


class FailureEvidenceCollector:
    """
    Collects browser evidence when a Playwright test fails.
    """

    def __init__(self, output_dir: str = "failure_evidence"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(
            parents=True,
            exist_ok=True
        )

    def collect(
        self,
        page: Page,
        test_result_id: int | str,
        error_message: str,
        failed_step: str | None = None
    ) -> dict:

        evidence = {
            "test_result_id": test_result_id,
            "error_message": error_message,
            "failed_step": failed_step,
            "page_url": None,
            "page_title": None,
            "page_content": None,
            "screenshot_path": None,
            "captured_at": datetime.now(
                timezone.utc
            ).isoformat()
        }

        try:
            if page and not page.is_closed():

                evidence["page_url"] = page.url

                evidence["page_title"] = page.title()

                evidence["page_content"] = (
                    page.locator("body").inner_text(
                        timeout=3000
                    )[:5000]
                )

                filename = (
                    f"failure_{test_result_id}_"
                    f"{datetime.now().strftime('%Y%m%d_%H%M%S')}.png"
                )

                screenshot_path = (
                    self.output_dir / filename
                )

                page.screenshot(
                    path=str(screenshot_path),
                    full_page=True,
                    timeout=5000
                )

                evidence["screenshot_path"] = str(
                    screenshot_path.resolve()
                )

        except Exception as exc:
            evidence["collection_error"] = str(exc)

        return evidence
