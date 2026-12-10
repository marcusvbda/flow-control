"""Actions: instructions that the user writes once and runs on any project, such as "review the
changes" or "update the dependencies". Each one is a markdown file with the name that the user gave
to it:

    <workspace>/actions/<name>.md
"""

from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints
from pydantic.alias_generators import to_camel

from .names import check_name, is_file_name
from .projects import Text
from .settings import InvalidSettings, load_settings

EXTENSION = ".md"


class ActionInput(BaseModel):
    """What the user fills in to create or change an action."""

    name: Annotated[Text, StringConstraints(min_length=1, max_length=80)]
    # Markdown, and it can be long.
    content: Annotated[Text, StringConstraints(min_length=1, max_length=200_000)]


class Action(BaseModel):
    # Sent as camelCase, like the keys of settings.json.
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    # The name of the file, without ".md": it is the name of the action too.
    id: str
    name: str
    content: str
    updated_at: str


class ActionNotFound(Exception):
    """There is no action with this id."""


def _folder() -> Path:
    workspace = load_settings().get("workspaceDir")
    if not workspace:
        raise InvalidSettings("Choose a workspace folder first.")
    return Path(workspace) / "actions"


def _file(folder: Path, action_id: str) -> Path:
    if not is_file_name(action_id):
        raise ActionNotFound(action_id)
    return folder / f"{action_id}{EXTENSION}"


def _read(file: Path) -> Action:
    try:
        content = file.read_text(encoding="utf-8")
        modified = datetime.fromtimestamp(file.stat().st_mtime, UTC)
    except (OSError, ValueError) as error:
        raise ActionNotFound(file.stem) from error
    return Action(
        id=file.stem,
        name=file.stem,
        content=content.strip(),
        updated_at=modified.isoformat(timespec="milliseconds"),
    )


def _write(file: Path, content: str) -> Action:
    try:
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(content + "\n", encoding="utf-8")
    except OSError as error:
        raise InvalidSettings(f"The action cannot be saved: {error.strerror}.") from error
    return _read(file)


def _check_free(folder: Path, name: str, own: Path | None = None) -> None:
    """Two actions cannot have the same name. Case does not count: macOS and Windows would make
    "review" and "Review" the same file."""
    for file in folder.glob(f"*{EXTENSION}") if folder.is_dir() else []:
        if file.stem.lower() == name.lower() and file != own:
            raise InvalidSettings(f"There is already an action named {file.stem}.")


def list_actions() -> list[Action]:
    """The actions, in alphabetical order."""
    folder = _folder()
    found: list[Action] = []
    for file in folder.glob(f"*{EXTENSION}") if folder.is_dir() else []:
        try:
            found.append(_read(file))
        except ActionNotFound:
            continue
    return sorted(found, key=lambda action: action.name.lower())


def get_action(action_id: str) -> Action:
    return _read(_file(_folder(), action_id))


def create_action(data: ActionInput) -> Action:
    folder = _folder()
    check_name(data.name, "action")
    _check_free(folder, data.name)
    return _write(folder / f"{data.name}{EXTENSION}", data.content)


def update_action(action_id: str, data: ActionInput) -> Action:
    """Change the action. If the name changed, its file is renamed (and so is its id)."""
    folder = _folder()
    file = _file(folder, action_id)
    _read(file)
    check_name(data.name, "action")
    _check_free(folder, data.name, own=file)
    target = folder / f"{data.name}{EXTENSION}"
    if file != target:
        try:
            file.rename(target)
        except OSError as error:
            raise InvalidSettings(f"The action cannot be renamed: {error.strerror}.") from error
    return _write(target, data.content)


def delete_action(action_id: str) -> None:
    file = _file(_folder(), action_id)
    _read(file)
    file.unlink()
