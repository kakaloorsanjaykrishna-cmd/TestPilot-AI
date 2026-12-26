
from playwright.sync_api import (
    sync_playwright,
    Browser,
    BrowserContext,
    Page,
)


class BrowserManager:
    def __init__(self, headless: bool = True):
        self.headless = headless
        self.playwright = None
        self.browser: Browser | None = None
        self.context: BrowserContext | None = None
        self.page: Page | None = None

    def start(self):
        if self.browser:
            return self

        self.playwright = sync_playwright().start()

        self.browser = self.playwright.chromium.launch(
            headless=self.headless
        )

        self.context = self.browser.new_context(
            viewport={
                "width": 1440,
                "height": 900
            },
            ignore_https_errors=False
        )

        self.page = self.context.new_page()
        self.page.set_default_timeout(10000)

        return self

    def new_page(self) -> Page:
        if not self.context:
            raise RuntimeError("Browser is not started")

        self.page = self.context.new_page()
        self.page.set_default_timeout(10000)

        return self.page

    def close(self):
        if self.context:
            self.context.close()
            self.context = None

        if self.browser:
            self.browser.close()
            self.browser = None

        if self.playwright:
            self.playwright.stop()
            self.playwright = None

        self.page = None

    def __enter__(self):
        return self.start()

    def __exit__(self, exc_type, exc_value, traceback):
        self.close()
