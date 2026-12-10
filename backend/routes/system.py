from pathlib import Path
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from backend.services import permissions, run_options, system, usage

from ..services.filesystem import JsonData
from ..services.settings import (
    ALIAS_PATTERN,
    ProvidersUpdate,
    RunChoice,
    SettingsUpdate,
    find_provider,
    load_settings,
    reset_settings,
    save_providers,
    save_run_choice,
    save_settings,
)

router = APIRouter(prefix="/system", tags=["system"])


class PickDirectoryRequest(BaseModel):
    initial: str | None = None


class DirectoryResponse(BaseModel):
    path: Path | None


class AliasCheckResponse(BaseModel):
    works: bool


class OpenTerminalResponse(BaseModel):
    # Also used when it is a window of the system settings that is opened.
    opened: bool


@router.get("/permissions")
def list_permissions() -> list[permissions.Permission]:
    return permissions.list_permissions()


@router.post("/permissions/open-settings")
def open_permission_settings() -> OpenTerminalResponse:
    return OpenTerminalResponse(opened=permissions.open_settings())


@router.post("/permissions/{permission_id}/request")
def request_permission(permission_id: str) -> list[permissions.Permission]:
    try:
        return permissions.request_permission(permission_id)
    except permissions.UnknownPermission as error:
        raise HTTPException(404, "Permission not found") from error


@router.get("/bootstrap")
def bootstrap() -> JsonData:
    return load_settings()


@router.put("/bootstrap")
def save_bootstrap(update: SettingsUpdate) -> JsonData:
    return save_settings(update)


@router.put("/providers")
def update_providers(update: ProvidersUpdate) -> JsonData:
    return save_providers(update)


@router.get("/providers/{provider_id}/usage")
def provider_usage(provider_id: str) -> usage.Usage:
    provider = find_provider(provider_id)
    if provider is None:
        raise HTTPException(404, "Provider not found")
    return usage.provider_usage(provider)


@router.get("/providers/{provider_id}/run-options")
def provider_run_options(provider_id: str) -> run_options.RunOptions:
    provider = find_provider(provider_id)
    if provider is None:
        raise HTTPException(404, "Provider not found")
    return run_options.provider_run_options(provider)


@router.put("/run-choice")
def update_run_choice(choice: RunChoice) -> JsonData:
    return save_run_choice(choice)


@router.post("/providers/{provider_id}/open-terminal")
def open_provider_terminal(provider_id: str) -> OpenTerminalResponse:
    # Only the alias of a saved provider is run, never a command that came with the request.
    provider = find_provider(provider_id)
    if provider is None:
        raise HTTPException(404, "Provider not found")
    system.open_terminal(provider.alias)
    return OpenTerminalResponse(opened=True)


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
