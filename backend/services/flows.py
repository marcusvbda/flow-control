"""The flows of a project. Each one is a folder inside the flows folder of its project, with
the same name that the user gave to the flow ("RP-9999" is the folder RP-9999, it is the id too):

    <workspace>/projects/<project id>/flows/<name>/flow.json        name and dates
    <workspace>/projects/<project id>/flows/<name>/description.md   what the flow is for

The description is a markdown file on its own, so that the AI provider can read it too.
"""

import json
import shutil
from datetime import UTC, datetime
from pathlib import Path
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, StringConstraints
from pydantic.alias_generators import to_camel

from .names import check_name, is_file_name
from .projects import Text, project_flows_folder
from .settings import InvalidSettings

FLOW_FILE = "flow.json"
DESCRIPTION_FILE = "description.md"
# The plan that the AI writes for the flow: its waves and tasks.
PLAN_FILE = "plan.md"


class FlowInput(BaseModel):
    """What the user fills in to create or change a flow."""

    name: Annotated[Text, StringConstraints(min_length=1, max_length=80)]
    # Markdown, and it can be long.
    description: Annotated[Text, StringConstraints(min_length=1, max_length=50_000)]


class Task(BaseModel):
    id: str
    title: str
    status: Literal["todo", "doing", "done"] = "todo"
    tags: list[str] = []


class Wave(BaseModel):
    id: str
    title: str
    tasks: list[Task] = []


class Flow(BaseModel):
    # Sent as camelCase, like the keys of settings.json.
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    id: str
    name: str
    description: str
    # Steps of the flow, with their tasks. They are in flow.json, to be written by the AI provider
    # (the app only reads them for now).
    waves: list[Wave] = []
    created_at: str
    updated_at: str


class FlowNotFound(Exception):
    """There is no flow with this id."""


def _now() -> str:
    return datetime.now(UTC).isoformat(timespec="milliseconds")


def _folder(flows: Path, flow_id: str) -> Path:
    if not is_file_name(flow_id):
        raise FlowNotFound(flow_id)
    return flows / flow_id


def _read_meta(folder: Path) -> dict:
    try:
        meta = json.loads((folder / FLOW_FILE).read_text(encoding="utf-8"))
    except (OSError, ValueError) as error:
        raise FlowNotFound(folder.name) from error
    if not isinstance(meta, dict):
        raise FlowNotFound(folder.name)
    return meta


def _read(folder: Path) -> Flow:
    meta = _read_meta(folder)
    try:
        description = (folder / DESCRIPTION_FILE).read_text(encoding="utf-8")
        name, created_at, updated_at = meta["name"], meta["createdAt"], meta["updatedAt"]
    except (OSError, KeyError) as error:
        raise FlowNotFound(folder.name) from error
    try:
        waves = [Wave.model_validate(wave) for wave in meta.get("waves", [])]
    except (ValueError, TypeError):
        waves = []  # A wave that is not well written does not hide the flow.
    return Flow(
        id=folder.name,
        name=name,
        description=description,
        waves=waves,
        created_at=created_at,
        updated_at=updated_at,
    )


def _write(
    folder: Path,
    name: str,
    description: str,
    created_at: str,
    updated_at: str,
    waves: list | None = None,
) -> Flow:
    """Save the flow. "waves" is what flow.json already has: it is kept as it is."""
    meta = {"id": folder.name, "name": name, "createdAt": created_at, "updatedAt": updated_at}
    if waves:
        meta["waves"] = waves
    try:
        folder.mkdir(parents=True, exist_ok=True)
        (folder / DESCRIPTION_FILE).write_text(description + "\n" if description else "", "utf-8")
        (folder / FLOW_FILE).write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    except OSError as error:
        raise InvalidSettings(f"The flow cannot be saved: {error.strerror}.") from error
    return _read(folder)


def _check_free(flows: Path, name: str, own: Path | None = None) -> None:
    """Two flows cannot have the same name. Case does not count: macOS and Windows would make
    "rp-9999" and "RP-9999" the same folder."""
    for folder in flows.iterdir() if flows.is_dir() else []:
        if folder.name.lower() == name.lower() and folder != own:
            raise InvalidSettings(f"There is already a flow named {folder.name}.")


def list_flows(project_id: str) -> list[Flow]:
    """The flows of the project, the last one changed first."""
    flows = project_flows_folder(project_id)
    found: list[Flow] = []
    for folder in flows.iterdir() if flows.is_dir() else []:
        try:
            found.append(_read(folder))
        except FlowNotFound:
            continue  # Not a flow: a folder that the user made, or one that is half written.
    return sorted(found, key=lambda flow: flow.updated_at, reverse=True)


def flow_folder(project_id: str, flow_id: str) -> Path:
    """The folder of the flow, where its files are kept (it must exist)."""
    folder = _folder(project_flows_folder(project_id), flow_id)
    if not folder.is_dir():
        raise FlowNotFound(flow_id)
    return folder


def get_flow(project_id: str, flow_id: str) -> Flow:
    return _read(_folder(project_flows_folder(project_id), flow_id))


def create_flow(project_id: str, data: FlowInput) -> Flow:
    flows = project_flows_folder(project_id)
    check_name(data.name, "flow")
    _check_free(flows, data.name)
    now = _now()
    return _write(flows / data.name, data.name, data.description, now, now)


def update_flow(project_id: str, flow_id: str, data: FlowInput) -> Flow:
    """Change the flow. If the name changed, its folder is renamed (and so is its id)."""
    flows = project_flows_folder(project_id)
    folder = _folder(flows, flow_id)
    current = _read(folder)
    waves = _read_meta(folder).get("waves")
    check_name(data.name, "flow")
    _check_free(flows, data.name, own=folder)
    if folder.name != data.name:
        try:
            folder.rename(flows / data.name)
        except OSError as error:
            raise InvalidSettings(f"The flow cannot be renamed: {error.strerror}.") from error
        folder = flows / data.name
    return _write(folder, data.name, data.description, current.created_at, _now(), waves)


def delete_flow(project_id: str, flow_id: str) -> None:
    """Delete the folder of the flow. Unlike a project, a flow lives only here."""
    folder = _folder(project_flows_folder(project_id), flow_id)
    _read(folder)  # Only a folder that is a flow is deleted.
    shutil.rmtree(folder)
