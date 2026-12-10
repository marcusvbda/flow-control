from fastapi import APIRouter, Response

from ..services import context
from ..services.context import ContextItem, ContextItemInput

router = APIRouter(prefix="/projects/{project_id}/context", tags=["context"])


@router.get("")
def list_all(project_id: str) -> list[ContextItem]:
    return context.list_items(project_id)


@router.post("")
def create(project_id: str, data: ContextItemInput) -> ContextItem:
    return context.create_item(project_id, data)


@router.put("/{item_id}")
def update(project_id: str, item_id: str, data: ContextItemInput) -> ContextItem:
    return context.update_item(project_id, item_id, data)


@router.delete("/{item_id}", status_code=204)
def delete(project_id: str, item_id: str) -> Response:
    context.delete_item(project_id, item_id)
    return Response(status_code=204)
