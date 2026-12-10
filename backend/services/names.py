"""Names that the user gives to things that are saved as a file or a folder with the same name."""

import re

from .settings import InvalidSettings

# What such a name cannot have: the characters that no system accepts in a file name (the
# slashes, among them, would leave the folder) and the control ones.
INVALID_NAME = re.compile(r'[<>:"/\\|?*\x00-\x1f]')


def is_file_name(name: str) -> bool:
    return (
        bool(name)
        and not INVALID_NAME.search(name)
        and not name.startswith(".")
        and not name.endswith(".")
        and name == name.strip()
    )


def check_name(name: str, what: str) -> None:
    """Raise a message for the user if the name cannot be the name of a file or folder."""
    if not is_file_name(name):
        raise InvalidSettings(
            f"The name of the {what} is the name of its file on the disk: it cannot have "
            '< > : " / \\ | ? * or start or end with a dot.'
        )
