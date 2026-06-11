import uuid
import os
from pathlib import Path


def generate_id() -> str:
    return str(uuid.uuid4())


def safe_filename(name: str) -> str:
    """Strip path traversal characters from an uploaded filename."""
    return Path(name).name


def cleanup_files(paths: list[str]) -> None:
    for p in paths:
        try:
            if p and os.path.exists(p):
                os.remove(p)
        except OSError:
            pass


def human_readable_size(byte_count: int) -> str:
    for unit in ("B", "KB", "MB", "GB"):
        if byte_count < 1024:
            return f"{byte_count:.1f} {unit}"
        byte_count //= 1024
    return f"{byte_count:.1f} TB"
