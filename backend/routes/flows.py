from fastapi import APIRouter, Response
from pydantic import BaseModel

from ..services import flows, review, runs
from ..services.flows import Flow, FlowInput

router = APIRouter(prefix="/projects/{project_id}/flows", tags=["flows"])
# What is running now, in every flow.
active_router = APIRouter(prefix="/runs", tags=["runs"])


@active_router.get("/active")
def active() -> list[runs.ActiveRun]:
    return runs.active_runs()


@router.get("")
def list_all(project_id: str) -> list[Flow]:
    return [runs.as_it_runs(project_id, flow) for flow in flows.list_flows(project_id)]


@router.post("")
def create(project_id: str, data: FlowInput) -> Flow:
    return flows.create_flow(project_id, data)


@router.get("/{flow_id}")
def read(project_id: str, flow_id: str) -> Flow:
    return runs.as_it_runs(project_id, flows.get_flow(project_id, flow_id))


@router.get("/{flow_id}/runs")
def list_runs(project_id: str, flow_id: str) -> list[runs.RunStatus]:
    return runs.list_runs(project_id, flow_id)


@router.post("/{flow_id}/runs")
def start_run(project_id: str, flow_id: str, data: runs.RunRequest) -> runs.RunStatus:
    return runs.start(project_id, flow_id, data)


@router.delete("/{flow_id}/runs/{run_id}")
def cancel_run(project_id: str, flow_id: str, run_id: str) -> list[runs.RunStatus]:
    return runs.cancel(project_id, flow_id, run_id)


@router.post("/{flow_id}/runs/{run_id}/finish")
def finish_run(project_id: str, flow_id: str, run_id: str) -> list[runs.RunStatus]:
    return runs.finish_current(project_id, flow_id, run_id)


@router.post("/{flow_id}/actions")
def start_action(project_id: str, flow_id: str, data: runs.ActionRequest) -> runs.RunStatus:
    """Run an action on the flow. It is then followed and stopped like the other runs of it."""
    return runs.start_action(project_id, data, flow_id)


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


@router.get("/{flow_id}/review")
def read_review(project_id: str, flow_id: str) -> review.Review:
    return runs.review_changes(project_id, flow_id)


@router.get("/{flow_id}/review/unviewed")
def count_unviewed(project_id: str, flow_id: str) -> int:
    return runs.review_unviewed(project_id, flow_id)


@router.get("/{flow_id}/review/file")
def read_review_file(project_id: str, flow_id: str, path: str) -> review.FileDiff:
    return runs.review_file(project_id, flow_id, path)


@router.put("/{flow_id}/review/viewed")
def mark_viewed(project_id: str, flow_id: str, data: review.ReviewMarks) -> review.Review:
    return runs.mark_reviewed(project_id, flow_id, data)


@router.post("/{flow_id}/review/approval")
def approve_changes(project_id: str, flow_id: str) -> review.Review:
    return runs.approve_changes(project_id, flow_id)


@router.post("/{flow_id}/review/changes")
def add_changes(project_id: str, flow_id: str, data: runs.ChangesInput) -> Flow:
    return runs.add_changes(project_id, flow_id, data)


@router.put("/{flow_id}")
def update(project_id: str, flow_id: str, data: FlowInput) -> Flow:
    return runs.as_it_runs(project_id, flows.update_flow(project_id, flow_id, data))


@router.delete("/{flow_id}", status_code=204)
def delete(project_id: str, flow_id: str) -> Response:
    runs.delete_flow(project_id, flow_id)
    return Response(status_code=204)
