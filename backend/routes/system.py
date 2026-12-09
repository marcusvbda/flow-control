from pathlib import Path

from fastapi import APIRouter
from pydantic import BaseModel

from backend.services import system

from ..services.filesystem import JsonData
from ..services.settings import load_settings

router = APIRouter(prefix="/system", tags=["system"])


class PickDirectoryRequest(BaseModel):
    initial: str | None = None


class DirectoryResponse(BaseModel):
    path: Path | None


@router.get("/bootstrap")
def bootstrap() -> JsonData:
    return load_settings()


@router.get("/documents-dir")
def documents_dir() -> DirectoryResponse:
    return DirectoryResponse(path=system.documents_dir())


@router.post("/pick-directory")
def pick_directory(request: PickDirectoryRequest) -> DirectoryResponse:
    return DirectoryResponse(path=system.pick_directory(request.initial))
