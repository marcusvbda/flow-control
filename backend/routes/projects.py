from fastapi import APIRouter
from pydantic import BaseModel

from ..services import projects, runs, system
from ..services.filesystem import JsonData
from ..services.projects import ProjectInput

router = APIRouter(prefix="/projects", tags=["projects"])

# Each one answers with the new content of settings.json, which has the list of projects.


@router.get("/pending")
def pending() -> list[runs.Pending]:
    """What waits for the user in each project."""
    return runs.pending()


@router.post("")
def create(data: ProjectInput) -> JsonData:
    return projects.create_project(data)


@router.put("/{project_id}")
def update(project_id: str, data: ProjectInput) -> JsonData:
    return projects.update_project(project_id, data)


@router.delete("/{project_id}")
def delete(project_id: str) -> JsonData:
    return projects.delete_project(project_id)


class OpenTerminalResponse(BaseModel):
    opened: bool


@router.post("/{project_id}/open-terminal")
def open_terminal(project_id: str) -> OpenTerminalResponse:
    """Open a terminal window in the folder of the project."""
    system.open_terminal(folder=projects.project_code_folder(project_id))
    return OpenTerminalResponse(opened=True)
