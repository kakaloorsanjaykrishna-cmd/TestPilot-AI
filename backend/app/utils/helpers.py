
from datetime import datetime, timezone
from pathlib import Path
import re


def get_current_timestamp() -> str:
    return datetime.now(timezone.utc).isoformat()


def ensure_directory(path: str) -> Path:
    directory = Path(path)
    directory.mkdir(parents=True, exist_ok=True)
    return directory


def sanitize_filename(filename: str) -> str:
    filename = Path(filename).name

    sanitized = re.sub(
        r"[^a-zA-Z0-9_.-]",
        "_",
        filename
    )

    return sanitized or "output"


def calculate_success_rate(
    passed: int,
    total: int
) -> float:
    if total <= 0:
        return 0.0

    return round((passed / total) * 100, 2)
