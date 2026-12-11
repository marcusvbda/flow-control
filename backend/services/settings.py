import os
import shutil
import sys
from pathlib import Path
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from .filesystem import JsonData, clear_json, get_json, set_json

# Same as "identifier" in tauri.conf.json, so that the Python backend and Tauri
# use the same folder.
APP_ID = "com.vibeflow.desktop"
# What the app was called before: its settings are brought over the first time.
FORMER_APP_ID = "com.flowcontrol.desktop"


def config_dir() -> Path:
    """The default folder for the app's configuration on this system."""
    if sys.platform == "win32":
        base = os.environ.get("APPDATA") or Path.home() / "AppData" / "Roaming"
    elif sys.platform == "darwin":
        base = Path.home() / "Library" / "Application Support"
    else:
        # Linux: the XDG specification says to ignore a relative XDG_CONFIG_HOME.
        base = os.environ.get("XDG_CONFIG_HOME", "")
        if not os.path.isabs(base):
            base = Path.home() / ".config"
    return Path(base) / APP_ID


def _bring_former_settings(folder: Path) -> None:
    """Copy the settings of the former name, only while there is nothing under the new one. The
    old file stays where it is."""
    former = folder.parent / FORMER_APP_ID / "settings.json"
    if folder.exists() or not former.is_file():
        return
    try:
        folder.mkdir(parents=True)
        shutil.copy2(former, folder / "settings.json")
    except OSError:
        pass  # The app starts as new, and the old file is still there.


class InvalidSettings(Exception):
    """The settings cannot be saved as they were sent."""


# What a terminal command can be called. Also keeps odd characters away from the shell.
ALIAS_PATTERN = r"^[A-Za-z0-9][A-Za-z0-9_.-]*$"


class Provider(BaseModel):
    id: str
    name: str = Field(min_length=1, max_length=40)
    # The terminal command that runs the provider.
    alias: str = Field(pattern=ALIAS_PATTERN, max_length=64)
    # Which tool the command is: it says how it is run and where its usage is read.
    icon: Literal["codex", "claude"]


class ProvidersUpdate(BaseModel):
    """The whole list of providers. The providers screen sends it back after each change."""

    providers: list[Provider]


class SettingsUpdate(BaseModel):
    """What the onboarding saves. The keys of settings.json are camelCase, like in the frontend."""

    model_config = ConfigDict(populate_by_name=True)

    workspace_dir: str = Field(alias="workspaceDir", min_length=1)
    providers: list[Provider] = Field(min_length=1)


def settings_path() -> Path:
    folder = config_dir()
    _bring_former_settings(folder)
    return folder / "settings.json"


# The tools that the app knows how to run.
SUPPORTED_PROVIDERS = ("claude", "codex")


def load_settings() -> JsonData:
    """Return the content of settings.json, creating an empty one if missing."""
    data = get_json(settings_path())
    # Providers of other tools, saved by an older version, cannot run anything: they are left out.
    if isinstance(data.get("providers"), list):
        data["providers"] = [
            provider
            for provider in data["providers"]
            if isinstance(provider, dict) and provider.get("icon") in SUPPORTED_PROVIDERS
        ]
    return data


def save_settings(update: SettingsUpdate) -> JsonData:
    """Save the settings, keeping the other keys of settings.json. Return the new content."""
    workspace = Path(update.workspace_dir).expanduser()
    if not workspace.is_absolute():
        raise InvalidSettings("The workspace folder must be a full path.")
    # The default workspace does not exist yet, so it is created here.
    try:
        workspace.mkdir(parents=True, exist_ok=True)
    except OSError as error:
        raise InvalidSettings(
            f"The workspace folder cannot be created: {error.strerror}."
        ) from error

    _check_unique_aliases(update.providers)

    data = update.model_dump(by_alias=True)
    return set_json(settings_path(), {**data, "workspaceDir": str(workspace)})


def _check_unique_aliases(providers: list[Provider]) -> None:
    aliases = [provider.alias.lower() for provider in providers]
    if len(set(aliases)) != len(aliases):
        raise InvalidSettings("Each provider needs a different terminal command.")


def save_providers(update: ProvidersUpdate) -> JsonData:
    """Replace the providers, keeping the other keys of settings.json. Return the new content."""
    _check_unique_aliases(update.providers)
    return set_json(settings_path(), {"providers": update.model_dump()["providers"]})


class RunChoice(BaseModel):
    """What a flow runs with. The last one chosen is kept for the next flow."""

    model_config = ConfigDict(populate_by_name=True)

    provider_id: str = Field(alias="providerId", max_length=100)
    model: str = Field(max_length=200)
    effort: str = Field(max_length=100)


def save_run_choice(choice: RunChoice) -> JsonData:
    """Keep the last run settings, with the other keys of settings.json. Return the new content."""
    return set_json(settings_path(), {"lastRun": choice.model_dump(by_alias=True)})


def find_provider(provider_id: str) -> Provider | None:
    """The saved provider with this id, if there is one."""
    for saved in load_settings().get("providers", []):
        if saved.get("id") == provider_id:
            return Provider.model_validate(saved)
    return None


def remember_asked_permissions(asked: list[str]) -> None:
    """Keep which permissions the user was already asked for (see permissions.py)."""
    set_json(settings_path(), {"askedPermissions": asked})


def reset_settings() -> JsonData:
    """Erase all the settings, so that the app shows the onboarding again."""
    return clear_json(settings_path())
