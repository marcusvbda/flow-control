import json
from pathlib import Path
from typing import Any

JsonData = Any


def get_json(path: Path) -> JsonData:
    try:
        content = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        path.parent.mkdir(parents=True, exist_ok=True)
        content = "{}\n"
        path.write_text(content, encoding="utf-8")
    return json.loads(content)


def set_json(path: Path, data: dict[str, Any]) -> JsonData:
    content = get_json(path)
    merged = {**content, **data}
    content = json.dumps(merged, indent=2, ensure_ascii=False) + "\n"
    path.write_text(content, encoding="utf-8")
    return json.loads(content)


def clear_json(path: Path) -> JsonData:
    """Replace the content of the file with an empty object."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("{}\n", encoding="utf-8")
    return {}
