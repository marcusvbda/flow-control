from fastapi import APIRouter, Response
from pydantic import BaseModel

from ..services import flows, prompts
from ..services.flows import Flow, FlowInput

router = APIRouter(prefix="/projects/{project_id}/flows", tags=["flows"])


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


@router.put("/{flow_id}")
def update(project_id: str, flow_id: str, data: FlowInput) -> Flow:
    return flows.update_flow(project_id, flow_id, data)


@router.delete("/{flow_id}", status_code=204)
def delete(project_id: str, flow_id: str) -> Response:
    flows.delete_flow(project_id, flow_id)
    return Response(status_code=204)
