from fastapi import APIRouter, Response

from ..services import actions, runs
from ..services.actions import Action, ActionInput

router = APIRouter(prefix="/actions", tags=["actions"])
# The runs of actions on a project.
runs_router = APIRouter(prefix="/projects/{project_id}/runs", tags=["actions"])


@router.get("")
def list_all() -> list[Action]:
    return actions.list_actions()


@router.post("")
def create(data: ActionInput) -> Action:
    return actions.create_action(data)


@router.put("/{action_id}")
def update(action_id: str, data: ActionInput) -> Action:
    return actions.update_action(action_id, data)


@router.delete("/{action_id}", status_code=204)
def delete(action_id: str) -> Response:
    actions.delete_action(action_id)
    return Response(status_code=204)


@runs_router.get("")
def list_runs(project_id: str) -> list[runs.RunStatus]:
    return runs.list_action_runs(project_id)


@runs_router.post("")
def start_run(project_id: str, data: runs.ActionRequest) -> runs.RunStatus:
    return runs.start_action(project_id, data)


@runs_router.delete("/{run_id}")
def cancel_run(project_id: str, run_id: str) -> list[runs.RunStatus]:
    return runs.cancel_action(project_id, run_id)
