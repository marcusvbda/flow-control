from typing import Annotated

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict, StringConstraints, model_validator
from pydantic.alias_generators import to_camel

from ..services import shells
from ..services.settings import find_provider

router = APIRouter(prefix="/shells", tags=["shells"])


class OpenShell(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)

    # What to open it for: one of the two.
    project_id: str = ""
    provider_id: str = ""

    @model_validator(mode="after")
    def one_target(self) -> "OpenShell":
        if bool(self.project_id) == bool(self.provider_id):
            raise ValueError("Give a project or a provider.")
        return self


class RenameShell(BaseModel):
    title: Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=1, max_length=shells.TITLE_LENGTH),
    ]


@router.get("")
def list_shells() -> list[shells.Shell]:
    return shells.list_shells()


@router.post("")
def open_shell(data: OpenShell) -> shells.Shell:
    if data.project_id:
        return shells.open_shell(data.project_id)
    # Only the alias of a saved provider is run, never a command that came with the request.
    provider = find_provider(data.provider_id)
    if provider is None:
        raise HTTPException(404, "Provider not found")
    return shells.open_provider_shell(provider)


@router.patch("/{shell_id}")
def rename(shell_id: str, data: RenameShell) -> shells.Shell:
    return shells.rename(shell_id, data.title)


@router.delete("/{shell_id}", status_code=204)
def close(shell_id: str) -> None:
    shells.close(shell_id)
