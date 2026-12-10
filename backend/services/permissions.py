"""The folders that macOS only opens to an app after the user allows it.

The permission is given to the app, and everything that it starts (the AI tools in the terminals)
has it too. When the app runs from a terminal (python dev.py), the permission is the one of that
terminal. Windows and Linux do not ask for it, so there is nothing to allow there.
"""

import os
import subprocess
import sys
from pathlib import Path
from typing import Literal

from pydantic import BaseModel

from . import settings

SETTINGS_URL = "x-apple.systempreferences:com.apple.preference.security?Privacy_FilesAndFolders"

# The name of each folder inside the home folder, and why the app needs it.
FOLDERS = {
    "documents": ("Documents", "Where your workspace is created by default."),
    "desktop": ("Desktop", "For the projects that you keep on the Desktop."),
    "downloads": ("Downloads", "For the projects that you keep in Downloads."),
}


class Permission(BaseModel):
    id: str
    name: str
    description: str
    # "pending": not asked yet.
    status: Literal["granted", "denied", "pending"]


class UnknownPermission(Exception):
    """There is no permission with this id."""


def list_permissions() -> list[Permission]:
    """What the app needs to be allowed to do, and what is allowed now. Empty outside macOS.

    A folder that was never asked for is not touched: the first access is what makes macOS ask,
    and that only happens when the user asks for it on the screen.
    """
    if sys.platform != "darwin":
        return []
    asked = settings.load_settings().get("askedPermissions", [])
    return [
        Permission(
            id=permission_id,
            name=name,
            description=description,
            status=_access(Path.home() / name) if permission_id in asked else "pending",
        )
        for permission_id, (name, description) in FOLDERS.items()
    ]


def request_permission(permission_id: str) -> list[Permission]:
    """Use the folder, so that macOS asks the user (the first time), and remember that it was
    asked. Waits for the answer."""
    if permission_id not in FOLDERS:
        raise UnknownPermission(permission_id)
    _access(Path.home() / FOLDERS[permission_id][0])
    asked = settings.load_settings().get("askedPermissions", [])
    settings.remember_asked_permissions(list(dict.fromkeys([*asked, permission_id])))
    return list_permissions()


def _access(folder: Path) -> Literal["granted", "denied"]:
    try:
        with os.scandir(folder) as entries:
            next(entries, None)
    except FileNotFoundError:
        return "granted"  # A folder that does not exist has nothing to protect.
    except OSError:
        return "denied"
    return "granted"


def open_settings() -> bool:
    """Open the privacy settings of macOS, where a refused permission can be allowed."""
    if sys.platform != "darwin":
        return False
    return subprocess.run(["open", SETTINGS_URL], check=False).returncode == 0
