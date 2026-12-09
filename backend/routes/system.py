from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, Query
from pydantic import BaseModel

from backend.services import system

from ..services.filesystem import JsonData
from ..services.settings import (
    ALIAS_PATTERN,
    SettingsUpdate,
    load_settings,
    reset_settings,
    save_settings,
)

router = APIRouter(prefix="/system", tags=["system"])


class PickDirectoryRequest(BaseModel):
    initial: str | None = None


class DirectoryResponse(BaseModel):
    path: Path | None


class AliasCheckResponse(BaseModel):
    works: bool


@router.get("/bootstrap")
def bootstrap() -> JsonData:
    return load_settings()


@router.put("/bootstrap")
def save_bootstrap(update: SettingsUpdate) -> JsonData:
    return save_settings(update)


@router.post("/reset-settings")
def reset() -> JsonData:
    return reset_settings()


@router.get("/default-workspace-dir")
def default_workspace_dir() -> DirectoryResponse:
    return DirectoryResponse(path=system.default_workspace_dir())


@router.post("/pick-directory")
def pick_directory(request: PickDirectoryRequest) -> DirectoryResponse:
    return DirectoryResponse(path=system.pick_directory(request.initial))


@router.get("/check-alias")
def check_alias(
    alias: Annotated[str, Query(pattern=ALIAS_PATTERN, max_length=64)],
) -> AliasCheckResponse:
    return AliasCheckResponse(works=system.alias_works(alias))
