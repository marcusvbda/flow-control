"""The terminals that the user opens inside the app, each with a shell in the folder of a project, or
running an AI provider.

They live only in memory: a screen that is loaded again finds them, and closing the app ends them.
"""

import secrets
import threading
from dataclasses import dataclass
from pathlib import Path

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from . import projects, system, terminals
from .settings import Provider

TITLE_LENGTH = 40


class ShellNotFound(Exception):
    pass


class Shell(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    id: str
    title: str
    # What it was opened for: one of the two.
    project_id: str = ""
    provider_id: str = ""
    # The shell ended (such as with "exit"): what it printed is still there, until it is closed.
    ended: bool = False


@dataclass
class _Entry:
    title: str
    session: terminals.Session
    project_id: str
    provider_id: str


# In the order they were opened, which is the order of the tabs.
_shells: dict[str, _Entry] = {}
_lock = threading.Lock()


def _key(shell_id: str) -> str:
    return f"shell:{shell_id}"


def _info(shell_id: str, entry: _Entry) -> Shell:
    return Shell(
        id=shell_id,
        title=entry.title,
        project_id=entry.project_id,
        provider_id=entry.provider_id,
        ended=entry.session.finished.is_set(),
    )


def _free_title(name: str) -> str:
    """The name, with a number if another terminal already has it."""
    base = name[: TITLE_LENGTH - 4].strip() or "Terminal"
    taken = {entry.title for entry in _shells.values()}
    title, number = base, 2
    while title in taken:
        title, number = f"{base} {number}", number + 1
    return title


def list_shells() -> list[Shell]:
    with _lock:
        return [_info(shell_id, entry) for shell_id, entry in _shells.items()]


def _open(
    name: str, command: list[str], folder: str, project_id: str = "", provider_id: str = ""
) -> Shell:
    shell_id = secrets.token_hex(8)
    try:
        session = terminals.start(
            _key(shell_id), command, folder, lambda _session, _code: None, is_shell=True
        )
    except OSError as error:
        raise system.TerminalUnavailable("The terminal could not be opened.") from error
    with _lock:
        entry = _shells[shell_id] = _Entry(_free_title(name), session, project_id, provider_id)
        return _info(shell_id, entry)


def open_shell(project_id: str) -> Shell:
    """Open a terminal in the code folder of the project, which the user saved. Raises
    TerminalUnavailable if it cannot."""
    folder = projects.project_code_folder(project_id)
    name = str(projects.get_project(project_id).get("name", ""))
    return _open(name, system.shell_command(), folder, project_id=project_id)


def open_provider_shell(provider: Provider) -> Shell:
    """Open a terminal that runs the alias of a saved provider, in the home folder. Raises
    TerminalUnavailable if it cannot."""
    command = system.shell_command(provider.alias)
    return _open(provider.name, command, str(Path.home()), provider_id=provider.id)


def rename(shell_id: str, title: str) -> Shell:
    with _lock:
        entry = _shells.get(shell_id)
        if entry is None:
            raise ShellNotFound(shell_id)
        entry.title = title
        return _info(shell_id, entry)


def session_for(shell_id: str) -> terminals.Session | None:
    with _lock:
        entry = _shells.get(shell_id)
        return entry.session if entry else None


def close(shell_id: str) -> None:
    """End the shell, with what runs in it, and forget it."""
    with _lock:
        entry = _shells.pop(shell_id, None)
    if entry is None:
        raise ShellNotFound(shell_id)
    entry.session.stop()
    terminals.discard(_key(shell_id), entry.session)


def close_all() -> None:
    for shell in list_shells():
        close(shell.id)
