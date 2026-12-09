from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from backend.services import system

router = APIRouter(prefix="/system", tags=["system"])


class PickDirectoryRequest(BaseModel):
    initial: str | None = None


class DirectoryResponse(BaseModel):
    path: str | None


@router.get("/documents-dir")
def documents_dir() -> DirectoryResponse:
    return DirectoryResponse(path=str(system.documents_dir()))


@router.post("/pick-directory")
def pick_directory(request: PickDirectoryRequest) -> DirectoryResponse:
    """Open the native folder picker. The path is null when the user cancels it."""
    initial = Path(request.initial).expanduser() if request.initial else None
    try:
        picked = system.pick_directory(initial)
    except system.PickerUnavailable as error:
        raise HTTPException(status_code=501, detail=str(error)) from error
    return DirectoryResponse(path=str(picked) if picked else None)
