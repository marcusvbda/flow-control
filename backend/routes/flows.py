from typing import Literal

from fastapi import APIRouter, Response
from pydantic import BaseModel

from ..services import flows, prompts, runs
from ..services.flows import Flow, FlowInput

router = APIRouter(prefix="/projects/{project_id}/flows", tags=["flows"])
# What is running now, in every flow.
active_router = APIRouter(prefix="/runs", tags=["runs"])


@active_router.get("/active")
def active() -> list[runs.ActiveRun]:
    return runs.active_runs()


@router.get("")
def list_all(project_id: str) -> list[Flow]:
    return flows.list_flows(project_id)


@router.post("")
def create(project_id: str, data: FlowInput) -> Flow:
    return flows.create_flow(project_id, data)


@router.get("/{flow_id}")
def read(project_id: str, flow_id: str) -> Flow:
    return flows.get_flow(project_id, flow_id)


class PromptResponse(BaseModel):
    prompt: str


@router.get("/{flow_id}/plan-prompt")
def plan_prompt(project_id: str, flow_id: str) -> PromptResponse:
    return PromptResponse(prompt=prompts.plan_prompt(project_id, flow_id))


@router.get("/{flow_id}/runs")
def list_runs(project_id: str, flow_id: str) -> list[runs.RunStatus]:
    return runs.list_runs(project_id, flow_id)


@router.post("/{flow_id}/runs")
def start_run(project_id: str, flow_id: str, data: runs.RunRequest) -> runs.RunStatus:
    return runs.start(project_id, flow_id, data)


@router.delete("/{flow_id}/runs/{run_id}")
def cancel_run(project_id: str, flow_id: str, run_id: str) -> list[runs.RunStatus]:
    return runs.cancel(project_id, flow_id, run_id)


class PlanDocument(BaseModel):
    markdown: str


@router.get("/{flow_id}/plan")
def read_plan(project_id: str, flow_id: str) -> PlanDocument:
    return PlanDocument(markdown=flows.read_plan(project_id, flow_id))


class PlanApproval(BaseModel):
    # The plan that the user read.
    version: str


@router.post("/{flow_id}/plan/approval")
def approve_plan(project_id: str, flow_id: str, data: PlanApproval) -> Flow:
    return flows.approve_plan(project_id, flow_id, data.version)


class TaskUpdate(BaseModel):
    status: Literal["todo", "done"]


@router.patch("/{flow_id}/tasks/{task_id}")
def update_task(project_id: str, flow_id: str, task_id: str, data: TaskUpdate) -> Flow:
    return runs.change_task_status(project_id, flow_id, task_id, data.status)


@router.put("/{flow_id}")
def update(project_id: str, flow_id: str, data: FlowInput) -> Flow:
    return flows.update_flow(project_id, flow_id, data)


@router.delete("/{flow_id}", status_code=204)
def delete(project_id: str, flow_id: str) -> Response:
    flows.delete_flow(project_id, flow_id)
    return Response(status_code=204)
