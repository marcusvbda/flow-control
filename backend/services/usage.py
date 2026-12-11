"""How much each AI provider was used, read from the files that the tools keep on this machine.

Claude Code writes every conversation to <config folder>/projects/**/*.jsonl and Codex writes
them to <codex folder>/sessions/**/*.jsonl. Nothing is sent anywhere: the files are only read.
"""

import json
import os
import re
from datetime import UTC, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel

from . import system
from .settings import Provider

WINDOW_DAYS = 7


class Camel(BaseModel):
    """Keys in camelCase on the wire, like the rest of the API."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Tokens(Camel):
    input: int = 0
    output: int = 0
    # Context that was written to the cache. Reading it again is cheap and is not counted here.
    cache_creation: int = 0
    cache_read: int = 0

    @property
    def total(self) -> int:
        return self.input + self.output + self.cache_creation


class Limit(Camel):
    """How much of a window of the plan was used (a plan can have more than one)."""

    window_minutes: int
    used_percent: float
    # Unix time (seconds) when the usage goes back to zero.
    resets_at: int


class Usage(Camel):
    supported: bool
    window_days: int = WINDOW_DAYS
    tokens: Tokens | None = None
    limits: list[Limit] = []


# How the tools are told to use another folder, and where they keep their files by default.
KINDS = {
    "claude": ("CLAUDE_CONFIG_DIR", ".claude"),
    "codex": ("CODEX_HOME", ".codex"),
}


def provider_usage(provider: Provider) -> Usage:
    if provider.icon not in KINDS:
        return Usage(supported=False)
    since = datetime.now(UTC) - timedelta(days=WINDOW_DAYS)
    folder = tool_folder(provider.icon, provider.alias)
    if provider.icon == "claude":
        return Usage(
            supported=True,
            tokens=claude_tokens(folder, since),
            limits=claude_limits(provider.alias),
        )
    tokens, limits = codex_usage(folder, since)
    return Usage(supported=True, tokens=tokens, limits=limits)


# The limits that "/usage" of Claude Code reports, and how long each window is, in minutes.
CLAUDE_WINDOWS = {"session": 300, "week (all models)": 10080}
USAGE_LINE = re.compile(
    r"^Current (session|week \(all models\)):\s*(\d+(?:\.\d+)?)% used[^\n]*?resets\s+([^\n]+)$",
    re.MULTILINE | re.IGNORECASE,
)
RESET_TIME = re.compile(
    r"(?:(?P<month>[A-Za-z]{3})[a-z]* (?P<day>\d{1,2}) at )?"
    r"(?P<hour>\d{1,2})(?::(?P<minute>\d{2}))?\s*(?P<half>am|pm)"
    r"(?:\s*\((?P<zone>[^)]+)\))?",
    re.IGNORECASE,
)
MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]


def claude_limits(alias: str) -> list[Limit]:
    """How much of the plan of Claude is used, as the "/usage" command of Claude Code says it.

    Claude Code does not save these numbers, but it can print them: running the alias with
    "-p /usage" answers at once and does not use the plan. It runs through the alias, so that the
    account of each alias (its CLAUDE_CONFIG_DIR) is the one that answers.
    """
    return parse_claude_usage(system.alias_output(alias, "-p /usage"))


def parse_claude_usage(text: str) -> list[Limit]:
    limits = []
    for name, used, reset_text in USAGE_LINE.findall(text):
        resets_at = _parse_reset(reset_text)
        if resets_at is not None:
            limits.append(
                Limit(
                    window_minutes=CLAUDE_WINDOWS[name.lower()],
                    used_percent=float(used),
                    resets_at=resets_at,
                )
            )
    return limits


def _parse_reset(text: str) -> int | None:
    """Unix time of "Dec 9 at 7:30pm (Europe/Dublin)". Without a date, it is the next 7:30pm."""
    match = RESET_TIME.search(text)
    if not match:
        return None
    try:
        zone = ZoneInfo(match["zone"]) if match["zone"] else None
    except (KeyError, ValueError):
        zone = None
    zone = zone or datetime.now().astimezone().tzinfo
    now = datetime.now(zone)
    hour = int(match["hour"]) % 12 + (12 if match["half"].lower() == "pm" else 0)
    minute = int(match["minute"] or 0)
    try:
        if match["month"] and match["month"].lower()[:3] in MONTHS:
            month = MONTHS.index(match["month"].lower()[:3]) + 1
            reset = now.replace(
                month=month,
                day=int(match["day"]),
                hour=hour,
                minute=minute,
                second=0,
                microsecond=0,
            )
            # A date that already passed this year is of the next year (a reset in January).
            if reset < now - timedelta(days=1):
                reset = reset.replace(year=reset.year + 1)
        else:
            reset = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
            if reset <= now:
                reset += timedelta(days=1)
    except ValueError:
        return None
    return int(reset.timestamp())


def tool_folder(kind: str, alias: str) -> Path:
    """The folder where the tool keeps its files when it runs through this alias.

    Many people have one alias for each account, such as
    alias claude-work='CLAUDE_CONFIG_DIR="$HOME/.claude-work" claude'. The folder is in the
    definition of the alias. Without it, the tool uses its default folder.
    """
    variable, default = KINDS[kind]
    match = re.search(rf"""{variable}=("[^"]*"|'[^']*'|[^\s"']+)""", system.alias_definition(alias))
    if match:
        # $HOME and ~ are the only things that are expanded, so that nothing is ever run.
        value = match.group(1).strip("\"'")
        value = value.replace("${HOME}", "$HOME").replace("$HOME", str(Path.home()))
        folder = Path(value).expanduser()
        if folder.is_absolute() and "$" not in value:
            return folder
    return Path.home() / default


def _parse_time(value: object) -> datetime | None:
    if not isinstance(value, str):
        return None
    try:
        return datetime.fromisoformat(value)
    except ValueError:
        return None


def _jsonl_files(folder: Path, since: datetime) -> list[Path]:
    """The .jsonl files below the folder that were changed since the date. Follows links."""
    cutoff = since.timestamp()
    files = []
    for root, _, names in os.walk(folder, followlinks=True):
        for name in names:
            if name.endswith(".jsonl"):
                path = Path(root, name)
                try:
                    if path.stat().st_mtime >= cutoff:
                        files.append(path)
                except OSError:
                    continue
    return files


def _json_lines(path: Path, needle: str):
    """The lines of the file that have the needle, as objects. Skips the rest without parsing."""
    try:
        with path.open(encoding="utf-8", errors="replace") as file:
            for line in file:
                if needle in line:
                    try:
                        yield json.loads(line)
                    except ValueError:
                        continue
    except OSError:
        return


def claude_tokens(folder: Path, since: datetime) -> Tokens:
    # A response is written more than once (once for each block of its content, and again when a
    # conversation is resumed in a new file). The id says which are the same, and the last copy
    # is the complete one.
    responses: dict[object, dict] = {}
    for path in _jsonl_files(folder / "projects", since):
        for entry in _json_lines(path, '"usage"'):
            message = entry.get("message")
            usage = message.get("usage") if isinstance(message, dict) else None
            time = _parse_time(entry.get("timestamp"))
            if not isinstance(usage, dict) or time is None or time < since:
                continue
            key = (
                (message.get("id"), entry.get("requestId"))
                if message.get("id")
                else entry.get("uuid")
            )
            responses[key] = usage
    tokens = Tokens()
    for usage in responses.values():
        tokens.input += int(usage.get("input_tokens") or 0)
        tokens.output += int(usage.get("output_tokens") or 0)
        tokens.cache_creation += int(usage.get("cache_creation_input_tokens") or 0)
        tokens.cache_read += int(usage.get("cache_read_input_tokens") or 0)
    return tokens


def codex_usage(folder: Path, since: datetime) -> tuple[Tokens, list[Limit]]:
    tokens = Tokens()
    newest: tuple[datetime, dict] | None = None
    for path in _jsonl_files(folder / "sessions", since):
        # Codex saves the total of the session so far, so what was used is the difference
        # between one event and the one before it (the same event can also repeat).
        before = (0, 0, 0)
        for entry in _json_lines(path, '"token_count"'):
            payload = entry.get("payload")
            time = _parse_time(entry.get("timestamp"))
            if not isinstance(payload, dict) or time is None:
                continue
            # The limits can come in an event of their own, with no count of tokens.
            if isinstance(payload.get("rate_limits"), dict) and (
                newest is None or time > newest[0]
            ):
                newest = (time, payload["rate_limits"])
            info = payload.get("info")
            if not isinstance(info, dict):
                continue
            total = info.get("total_token_usage") or {}
            cached = int(total.get("cached_input_tokens") or 0)
            now = (
                int(total.get("input_tokens") or 0) - cached,
                int(total.get("output_tokens") or 0),
                cached,
            )
            # Events before the window still count to know where the window starts.
            if time >= since:
                tokens.input += max(now[0] - before[0], 0)
                tokens.output += max(now[1] - before[1], 0)
                tokens.cache_read += max(now[2] - before[2], 0)
            before = now
    return tokens, _plan(newest[1]) if newest else []


def _plan(rate_limits: dict) -> list[Limit]:
    """The windows of the plan (such as 5 hours and a week), the shortest first, as for Claude."""
    now = datetime.now(UTC).timestamp()
    limits = []
    for name in ("primary", "secondary"):
        window = rate_limits.get(name)
        if not isinstance(window, dict):
            continue
        minutes, resets = window.get("window_minutes"), window.get("resets_at")
        # An old reading is of a window that has ended: the real value now is unknown.
        if not minutes or not resets or resets <= now:
            continue
        limits.append(
            Limit(
                used_percent=float(window.get("used_percent") or 0),
                resets_at=int(resets),
                window_minutes=int(minutes),
            )
        )
    return sorted(limits, key=lambda limit: limit.window_minutes)
