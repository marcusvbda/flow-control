"""The models and effort levels that a provider offers, as the version installed here says.

Nothing is made up: the options come from the help of the command itself and from the files
that the tool keeps on this machine. A provider whose command says nothing has no options.
"""

import json
import re
from pathlib import Path

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from . import system, usage
from .settings import Provider


class Camel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Option(Camel):
    value: str
    label: str


class RunOptions(Camel):
    models: list[Option] = []
    efforts: list[Option] = []


# A line of the help that starts an option, such as "  --effort <level>   Effort level".
OPTION_LINE = re.compile(r"^\s{1,8}(?:-\w,\s*)?--[\w-]+")
CHOICES = re.compile(r"\(choices:\s*([^)]*)\)", re.IGNORECASE)
QUOTED = re.compile(r"""["']([A-Za-z][\w.\[\]-]*)["']""")
WORD_LIST = re.compile(r"\(([a-z][a-z0-9-]*(?:,\s*[a-z][a-z0-9-]*)+)\)")


def _option_text(help_text: str, name: str) -> str:
    """The description of "--name" in the help: its line and the lines that continue it."""
    lines = help_text.splitlines()
    for index, line in enumerate(lines):
        if re.match(rf"^\s{{1,8}}(?:-\w,\s*)?--{re.escape(name)}(?:[\s=<\[]|$)", line):
            block = [line]
            for next_line in lines[index + 1 :]:
                if not next_line.strip() or OPTION_LINE.match(next_line):
                    break
                block.append(next_line.strip())
            return " ".join(part.strip() for part in block)
    return ""


LEVEL_LABELS = {"xhigh": "Extra high"}


def _label(value: str) -> str:
    return LEVEL_LABELS.get(value) or value[:1].upper() + value[1:]


def parse_efforts(help_text: str) -> list[Option]:
    """The levels in "--effort <level>  Effort level (low, medium, high)"."""
    for name in ("effort", "reasoning-effort"):
        text = _option_text(help_text, name)
        match = CHOICES.search(text)
        if match:
            levels = QUOTED.findall(match.group(1))
        else:
            word_list = WORD_LIST.search(text)
            levels = re.split(r",\s*", word_list.group(1)) if word_list else []
        if levels:
            return [Option(value=level, label=_label(level)) for level in dict.fromkeys(levels)]
    return []


def parse_models(help_text: str) -> list[Option]:
    """The models that "--model" says it accepts: its choices, or the aliases it names."""
    text = _option_text(help_text, "model")
    match = CHOICES.search(text)
    if match:
        names = QUOTED.findall(match.group(1))
    else:
        # "Use an alias for the latest model (e.g. 'fable', 'opus', or 'sonnet')".
        examples = re.search(r"\(e\.g\.[^)]*\)", text)
        names = QUOTED.findall(examples.group(0)) if examples else []
    return [Option(value=name, label=_label(name)) for name in dict.fromkeys(names)]


def _extra_label(item: dict) -> str:
    """ "Fable 5.2" from a description like "Fable 5.2 · Most capable...", else the label."""
    description = str(item.get("description") or "").split("·")[0].strip()
    return description or str(item.get("label") or item["value"])


def claude_extra_models(folder: Path) -> list[Option]:
    """Models that the account has been given besides the aliases, such as a new one."""
    candidates = [folder / ".claude.json"]
    if folder.name == ".claude":
        candidates.append(folder.parent / ".claude.json")
    for path in candidates:
        try:
            data = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        extras = data.get("additionalModelOptionsCache")
        if isinstance(extras, list):
            return [
                Option(value=item["value"], label=_extra_label(item))
                for item in extras
                if isinstance(item, dict) and isinstance(item.get("value"), str)
            ]
    return []


def codex_models(folder: Path) -> tuple[list[Option], list[Option]]:
    """The models that Codex lists in its own cache, and the effort levels they accept."""
    try:
        data = json.loads((folder / "models_cache.json").read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return [], []
    models: list[Option] = []
    levels: dict[str, None] = {}
    for item in data.get("models", []) if isinstance(data, dict) else []:
        if not isinstance(item, dict) or item.get("visibility") not in (None, "list"):
            continue
        slug = item.get("slug")
        if not isinstance(slug, str):
            continue
        models.append(Option(value=slug, label=str(item.get("display_name") or slug)))
        for level in item.get("supported_reasoning_levels") or []:
            name = level.get("effort") if isinstance(level, dict) else level
            if isinstance(name, str):
                levels[name] = None
    return models, [Option(value=level, label=_label(level)) for level in levels]


def _merge(*groups: list[Option]) -> list[Option]:
    merged: dict[str, Option] = {}
    for group in groups:
        for option in group:
            merged.setdefault(option.value, option)
    return list(merged.values())


def provider_run_options(provider: Provider) -> RunOptions:
    help_text = system.alias_output(provider.alias, "--help")
    models = parse_models(help_text)
    efforts = parse_efforts(help_text)
    if provider.icon == "claude":
        folder = usage.tool_folder("claude", provider.alias)
        models = _merge(models, claude_extra_models(folder))
    elif provider.icon == "codex":
        cached_models, cached_efforts = codex_models(usage.tool_folder("codex", provider.alias))
        models = _merge(cached_models, models)
        efforts = _merge(efforts, cached_efforts)
    return RunOptions(models=models, efforts=efforts)
