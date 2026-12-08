import json
import os
import sys
from pathlib import Path
from typing import Any

# Same as "identifier" in tauri.conf.json, so that the Python backend and Tauri
# use the same folder.
APP_ID = "com.flowcontrol.desktop"


def config_dir() -> Path:
    """The default folder for the app's configuration on this system."""
    if sys.platform == "win32":
        base = os.environ.get("APPDATA") or Path.home() / "AppData" / "Roaming"
    elif sys.platform == "darwin":
        base = Path.home() / "Library" / "Application Support"
    else:
        # Linux: the XDG specification says to ignore a relative XDG_CONFIG_HOME.
        base = os.environ.get("XDG_CONFIG_HOME", "")
        if not os.path.isabs(base):
            base = Path.home() / ".config"
    return Path(base) / APP_ID


def load_settings() -> dict[str, Any]:
    """Return the content of settings.json, creating an empty one if missing."""
    path = config_dir() / "settings.json"
    try:
        content = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        path.parent.mkdir(parents=True, exist_ok=True)
        content = "{}\n"
        path.write_text(content, encoding="utf-8")
    # An invalid file raises an error instead of being overwritten.
    return json.loads(content)
