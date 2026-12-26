
from pathlib import Path
import re
from playwright.sync_api import Page


class ScreenshotManager:

    def __init__(self, output_dir: str = "screenshots"):
        self.output_dir = Path(output_dir).resolve()
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def capture(
        self,
        page: Page,
        filename: str = "screenshot.png",
        full_page: bool = True
    ) -> str:
        # Prevent path traversal through the filename.
        safe_name = re.sub(
            r"[^a-zA-Z0-9_.-]",
            "_",
            Path(filename).name
        )

        if not safe_name.lower().endswith(".png"):
            safe_name += ".png"

        output_path = self.output_dir / safe_name

        page.screenshot(
            path=str(output_path),
            full_page=full_page
        )

        return str(output_path)
