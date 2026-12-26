
from urllib.parse import urljoin, urlparse
from time import perf_counter

from playwright.sync_api import Page

from app.browser.browser_manager import BrowserManager
from app.browser.failure_evidence import FailureEvidenceCollector
from app.test_engine.result_collector import ResultCollector
from app.test_engine.step_parser import StepParser


class TestRunner:
    """
    Executes supported test cases using Playwright
    and collects browser evidence when failures occur.
    """

    ALLOWED_ACTIONS = {
        "navigate",
        "click",
        "fill",
        "assert_visible",
        "assert_text"
    }

    def __init__(self, base_url: str):
        parsed = urlparse(base_url)

        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError(
                "A valid HTTP or HTTPS URL is required"
            )

        self.base_url = base_url.rstrip("/") + "/"

        self.collector = ResultCollector()
        self.parser = StepParser()

        self.evidence_collector = FailureEvidenceCollector(
            output_dir="failure_evidence"
        )

    def resolve_url(self, value: str) -> str:
        target = urljoin(self.base_url, value)

        parsed_target = urlparse(target)
        parsed_base = urlparse(self.base_url)

        if (
            parsed_target.scheme != parsed_base.scheme
            or parsed_target.netloc != parsed_base.netloc
        ):
            raise ValueError(
                "Navigation outside the target origin is blocked"
            )

        return target

    def execute_step(self, page: Page, step: dict):
        action = step.get("action")

        if action not in self.ALLOWED_ACTIONS:
            raise ValueError(
                f"Unsupported action: {action}"
            )

        selector = step.get("selector")

        if action == "navigate":

            page.goto(
                self.resolve_url(step["value"]),
                wait_until="domcontentloaded"
            )

        elif action == "click":

            page.locator(selector).click()

        elif action == "fill":

            page.locator(selector).fill(step["value"])

        elif action == "assert_visible":

            page.locator(selector).wait_for(
                state="visible",
                timeout=10000
            )

        elif action == "assert_text":

            actual = page.locator(selector).inner_text()
            expected = step["value"]

            assert expected in actual, (
                f"Expected '{expected}', got '{actual}'"
            )

    def run_test(self, test_case: dict) -> dict:

        start_time = perf_counter()

        page_url = None
        page = None
        failed_step = None
        error = None
        evidence = None

        try:

            structured_steps = self.parser.parse(
                test_case.get("steps", [])
            )

            with BrowserManager(headless=True) as browser:

                page = browser.page

                try:

                    page.goto(
                        self.base_url,
                        wait_until="domcontentloaded"
                    )

                    for step in structured_steps:

                        failed_step = str(step)

                        self.execute_step(page, step)

                    page_url = page.url

                except Exception as exc:

                    error = str(exc)
                    page_url = page.url if not page.is_closed() else None

                    evidence = self.evidence_collector.collect(
                        page=page,
                        test_result_id=test_case.get("test_id", "unknown"),
                        error_message=error,
                        failed_step=failed_step
                    )

            if error:
                status = "failed"
            else:
                status = "passed"

        except Exception as exc:

            status = "failed"
            error = str(exc)

            # Handles parser errors and browser startup errors.
            evidence = self.evidence_collector.collect(
                page=page,
                test_result_id=test_case.get("test_id", "unknown"),
                error_message=error,
                failed_step=failed_step
            )

        duration = perf_counter() - start_time

        result = self.collector.collect(
            test_case=test_case,
            status=status,
            error=error,
            page_url=page_url,
            duration_seconds=duration
        )

        # Attach evidence to the collected result.
        if evidence:
            result["failure_evidence"] = evidence
            result["screenshot_path"] = evidence.get(
                "screenshot_path"
            )

        return result

    def run_suite(self, test_cases: list[dict]) -> list[dict]:

        return [
            self.run_test(test_case)
            for test_case in test_cases
        ]
