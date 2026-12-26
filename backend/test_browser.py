from app.browser.browser_manager import BrowserManager
from app.browser.page_analyzer import PageAnalyzer
from app.browser.screenshot_manager import ScreenshotManager

with BrowserManager(headless=False) as browser:
    page = browser.page

    page.goto("https://example.com")

    analysis = PageAnalyzer.analyze(page)

    print("\nPAGE ANALYSIS")
    print(analysis)

    screenshot = ScreenshotManager().capture(
        page,
        "testpilot_demo.png"
    )

    print("\nScreenshot saved:", screenshot)