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
from typing import Annotated

from pydantic import BaseModel, ConfigDict, StringConstraints
from pydantic.alias_generators import to_camel

from .names import check_name, is_file_name
from .plan import Wave, parse_plan, plan_version
from .projects import Text, project_flows_folder
from .settings import InvalidSettings

FLOW_FILE = "flow.json"
DESCRIPTION_FILE = "description.md"
# The plan that the AI writes for the flow: its waves and tasks.
PLAN_FILE = "plan.md"
# What the runs of the flow changed in the code, and whether the user approved it (see review.py).
REVIEW_FILE = "review.json"


class FlowInput(BaseModel):
    """What the user fills in to create or change a flow."""

    name: Annotated[Text, StringConstraints(min_length=1, max_length=80)]
    # Markdown, and it can be long.
    description: Annotated[Text, StringConstraints(min_length=1, max_length=50_000)]


class Flow(BaseModel):
    # Sent as camelCase, like the keys of settings.json.
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    id: str
    name: str
    description: str
    # Steps of the flow, with their tasks. They come from the plan that the AI wrote (plan.md) and,
    # if there is none, from flow.json (the app only reads them).
    waves: list[Wave] = []
    # When the plan was written. A new value means that the waves changed.
    plan_updated_at: str | None = None
    # Which plan is in plan.md, and whether the user approved it. Nothing runs before that.
    plan_version: str | None = None
    plan_approved: bool = False
    # The user reviewed and approved what the flow changed. With all the tasks done, only this
    # makes it completed.
    approved: bool = False
    # A run stopped with an error and nothing took it up again (the runs tell it, see runs.py).
    stopped_with_error: bool = False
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
    plan_updated_at = None
    version = None
    plan_file = folder / PLAN_FILE
    try:
        plan_waves = parse_plan(plan_file.read_text(encoding="utf-8"))
        if plan_waves:
            waves = plan_waves
            version = plan_version(plan_waves)
            modified = datetime.fromtimestamp(plan_file.stat().st_mtime, UTC)
            plan_updated_at = modified.isoformat(timespec="milliseconds")
    except OSError:
        pass  # There is no plan yet.
    tasks = [task for wave in waves for task in wave.tasks]
    approved = (
        bool(tasks)
        and all(task.status == "done" for task in tasks)
        and _approved_plan(folder) == plan_version(waves)
    )
    return Flow(
        id=folder.name,
        name=name,
        description=description,
        waves=waves,
        plan_updated_at=plan_updated_at,
        plan_version=version,
        plan_approved=version is not None and meta.get("approvedPlan") == version,
        approved=approved,
        created_at=created_at,
        updated_at=updated_at,
    )


def _approved_plan(folder: Path) -> str | None:
    """The plan whose changes the user approved."""
    try:
        review = json.loads((folder / REVIEW_FILE).read_text(encoding="utf-8"))
        return review["approved"]["plan"]
    except (OSError, ValueError, KeyError, TypeError):
        return None


def _write(
    folder: Path,
    name: str,
    description: str,
    created_at: str,
    updated_at: str,
    waves: list | None = None,
    approved_plan: str | None = None,
) -> Flow:
    """Save the flow. "waves" and "approved_plan" are what flow.json already has: they are kept
    as they are."""
    meta = {"id": folder.name, "name": name, "createdAt": created_at, "updatedAt": updated_at}
    if waves:
        meta["waves"] = waves
    if approved_plan:
        meta["approvedPlan"] = approved_plan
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


def read_plan(project_id: str, flow_id: str) -> str:
    """The plan as it is written, to be read. Empty while there is none."""
    try:
        return (flow_folder(project_id, flow_id) / PLAN_FILE).read_text(encoding="utf-8")
    except FileNotFoundError:
        return ""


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
    meta = _read_meta(folder)
    check_name(data.name, "flow")
    _check_free(flows, data.name, own=folder)
    if folder.name != data.name:
        try:
            folder.rename(flows / data.name)
        except OSError as error:
            raise InvalidSettings(f"The flow cannot be renamed: {error.strerror}.") from error
        folder = flows / data.name
    return _write(
        folder,
        data.name,
        data.description,
        current.created_at,
        _now(),
        meta.get("waves"),
        meta.get("approvedPlan"),
    )


def approve_plan(project_id: str, flow_id: str, version: str) -> Flow:
    """Mark the plan as approved. "version" is the one that the user read."""
    folder = _folder(project_flows_folder(project_id), flow_id)
    flow = _read(folder)
    if flow.plan_version is None:
        raise InvalidSettings("This flow has no plan to approve.")
    if flow.plan_version != version:
        raise InvalidSettings("The plan changed since you read it. Read it again.")
    meta = {**_read_meta(folder), "approvedPlan": version}
    try:
        (folder / FLOW_FILE).write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    except OSError as error:
        raise InvalidSettings(f"The flow cannot be saved: {error.strerror}.") from error
    return _read(folder)


def delete_flow(project_id: str, flow_id: str) -> None:
    """Delete the folder of the flow. Unlike a project, a flow lives only here."""
    folder = _folder(project_flows_folder(project_id), flow_id)
    _read(folder)  # Only a folder that is a flow is deleted.
    shutil.rmtree(folder)
