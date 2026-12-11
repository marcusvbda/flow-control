from fastapi import APIRouter

from ..services import projects, runs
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
