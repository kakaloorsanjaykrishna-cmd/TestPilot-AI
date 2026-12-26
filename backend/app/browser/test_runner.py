
from urllib.parse import urljoin, urlparse

from playwright.sync_api import Page

from app.browser.browser_manager import BrowserManager
from app.test_engine.result_collector import ResultCollector


class TestRunner:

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
            raise ValueError("A valid HTTP or HTTPS base URL is required")

        self.base_url = base_url.rstrip("/") + "/"

    def _resolve_url(self, value: str) -> str:
        target = urljoin(self.base_url, value)
        parsed = urlparse(target)
        base = urlparse(self.base_url)

        if (
            parsed.scheme != base.scheme
            or parsed.netloc != base.netloc
        ):
            raise ValueError("Navigation outside the target origin is blocked")

        return target

    def execute_step(self, page: Page, step: dict):
        action = step.get("action")

        if action not in self.ALLOWED_ACTIONS:
            raise ValueError(f"Unsupported action: {action}")

        selector = step.get("selector")

        if action == "navigate":
            page.goto(
                self._resolve_url(step["value"]),
                wait_until="domcontentloaded"
            )

        elif action == "click":
            page.locator(selector).click()

        elif action == "fill":
            page.locator(selector).fill(step["value"])

        elif action == "assert_visible":
            assert page.locator(selector).is_visible(), (
                f"Element not visible: {selector}"
            )

        elif action == "assert_text":
            expected = step["value"]
            actual = page.locator(selector).inner_text()

            assert expected in actual, (
                f"Expected text '{expected}' not found. "
                f"Actual text: '{actual}'"
            )

    def run_test(self, test_case: dict) -> dict:
        collector = ResultCollector()

        with BrowserManager(headless=True) as browser:
            page = browser.page

            try:
                page.goto(
                    self.base_url,
                    wait_until="domcontentloaded"
                )

                for step in test_case.get("steps", []):
                    self.execute_step(page, step)

                return collector.collect(
                    test_case=test_case,
                    status="passed",
                    error=None,
                    page_url=page.url
                )

            except Exception as exc:
                return collector.collect(
                    test_case=test_case,
                    status="failed",
                    error=str(exc),
                    page_url=page.url if page else None
                )

    def run_suite(self, test_cases: list[dict]) -> list[dict]:
        return [
            self.run_test(test_case)
            for test_case in test_cases
        ]
