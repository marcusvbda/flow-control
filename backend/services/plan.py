"""The plan of a flow: the plan.md that the AI writes, read as waves of tasks.

The format is the one of backend/prompts/plan-template.md:

    ## Wave 1: <title>
    **Goal:** ...
    ### Task 1.1: <title>
    - **Status:** todo
    - **Progress:** 0%
    **Guidance** ...  **Steps** (- [ ] ...)  **Done when** (- ...)

The reading is forgiving about spaces, case and the dash after the number, because the AI is not
a machine, but it needs the headings of waves and tasks.
"""

import hashlib
import json
import re
from typing import Literal

from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class Camel(BaseModel):
    """Keys in camelCase on the wire, like the rest of the API."""

    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Step(Camel):
    text: str
    done: bool = False


class Task(Camel):
    id: str
    title: str
    status: Literal["todo", "doing", "done"] = "todo"
    tags: list[str] = []
    # How much of the task is done, from 0 to 100.
    progress: int = 0
    # Markdown: what to do, with everything that is needed to do it.
    guidance: str = ""
    steps: list[Step] = []
    done_when: list[str] = []


class Wave(Camel):
    id: str
    title: str
    goal: str = ""
    tasks: list[Task] = []


WAVE = re.compile(r"^##\s+Wave\s+(\d+)\s*[:.\-–—]?\s*(.*?)\s*$", re.IGNORECASE)
TASK = re.compile(r"^###\s+Task\s+(\d+(?:\.\d+)*)\s*[:.\-–—]?\s*(.*?)\s*$", re.IGNORECASE)
FIELD = re.compile(r"^\s*[-*]\s+\*\*(Status|Progress):?\*\*:?\s*(.*?)\s*$", re.IGNORECASE)
GOAL = re.compile(r"^\*\*Goal:?\*\*:?\s*(.*)$", re.IGNORECASE)
SECTION = re.compile(r"^\*\*(Guidance|Steps|Done when):?\*\*:?\s*$", re.IGNORECASE)
STEP = re.compile(r"^\s*[-*]\s+\[([ xX])\]\s+(.*?)\s*$")
BULLET = re.compile(r"^\s*[-*]\s+(.*?)\s*$")
FENCE = re.compile(r"^\s*(```|~~~)")


def _status(text: str) -> Literal["todo", "doing", "done"]:
    text = text.lower()
    if re.search(r"done|complete|finish", text):
        return "done"
    if re.search(r"doing|progress|start|wip", text):
        return "doing"
    return "todo"


class _Builder:
    """The task that is being read: its lines, until the next heading."""

    def __init__(self, id_: str, title: str) -> None:
        self.id = id_
        self.title = title
        self.status: Literal["todo", "doing", "done"] = "todo"
        self.progress: int | None = None
        self.guidance: list[str] = []
        self.steps: list[Step] = []
        self.done_when: list[str] = []
        self.section = ""

    def line(self, line: str) -> None:
        if match := FIELD.match(line):
            if match.group(1).lower() == "status":
                self.status = _status(match.group(2))
            elif number := re.search(r"\d+", match.group(2)):
                self.progress = min(int(number.group()), 100)
        elif match := SECTION.match(line.strip()):
            self.section = match.group(1).lower()
        elif self.section == "guidance":
            self.guidance.append(line)
        elif self.section == "steps" and (match := STEP.match(line)):
            self.steps.append(Step(text=match.group(2), done=match.group(1) != " "))
        elif self.section == "done when" and (match := BULLET.match(line)):
            self.done_when.append(match.group(1))

    def build(self) -> Task:
        if self.status == "done":
            progress = 100
        elif self.progress is not None:
            progress = self.progress
        elif self.steps:
            progress = round(100 * sum(step.done for step in self.steps) / len(self.steps))
        else:
            progress = 0
        return Task(
            id=self.id,
            title=self.title,
            status=self.status,
            progress=progress,
            guidance="\n".join(self.guidance).strip(),
            steps=self.steps,
            done_when=self.done_when,
        )


def parse_plan(text: str) -> list[Wave]:
    """The waves of the plan, each with its tasks. Empty if the text has no wave."""
    waves: list[Wave] = []
    goal_lines: list[str] = []
    task: _Builder | None = None
    in_fence = False

    def finish_task() -> None:
        nonlocal task
        if task is not None and waves:
            waves[-1].tasks.append(task.build())
        task = None

    def finish_goal() -> None:
        if waves and not waves[-1].goal:
            waves[-1].goal = " ".join(line.strip() for line in goal_lines if line.strip())
        goal_lines.clear()

    for line in text.splitlines():
        if FENCE.match(line):
            in_fence = not in_fence
        wave = None if in_fence else WAVE.match(line)
        new_task = None if in_fence or wave else TASK.match(line)
        if wave:
            finish_task()
            finish_goal()
            waves.append(Wave(id=wave.group(1), title=wave.group(2) or f"Wave {wave.group(1)}"))
        elif new_task and waves:
            finish_task()
            finish_goal()
            task = _Builder(new_task.group(1), new_task.group(2) or f"Task {new_task.group(1)}")
        elif task is not None:
            task.line(line)
        elif waves and not waves[-1].tasks:
            # Between the wave heading and its first task: the goal.
            goal = GOAL.match(line)
            goal_lines.append(goal.group(1) if goal else line)
    finish_task()
    finish_goal()
    return waves


def set_task_status(
    text: str, task_id: str, status: Literal["todo", "doing", "done"]
) -> str | None:
    """The plan with the status of one task changed (its progress too, when it is done or goes back
    to the start). None if it has no such task."""
    lines = text.split("\n")
    start, end = None, len(lines)
    fields: dict[str, int] = {}
    in_fence = False
    for index, line in enumerate(lines):
        if FENCE.match(line):
            in_fence = not in_fence
        if in_fence:
            continue
        heading = TASK.match(line)
        if start is None:
            if heading and heading.group(1) == task_id:
                start = index
        elif heading or WAVE.match(line):
            end = index
            break
        elif match := FIELD.match(line):
            fields.setdefault(match.group(1).lower(), index)
    if start is None:
        return None
    values = {"status": status}
    if status != "doing":
        values["progress"] = "100%" if status == "done" else "0%"
    missing = []
    for name, value in values.items():
        written = f"- **{name.title()}:** {value}"
        if name in fields and fields[name] < end:
            lines[fields[name]] = written
        else:
            missing.append(written)
    if missing:
        lines[start + 1 : start + 1] = ["", *missing]
    return "\n".join(lines)


def plan_version(waves: list[Wave]) -> str:
    """What the plan asks to be done, as a short code. It stays the same while the tasks are done
    (status, progress and ticked steps do not count) and changes when the plan is rewritten, so
    that an approval is only of the plan that was read."""
    content = [
        [
            wave.title,
            wave.goal,
            [
                [
                    task.id,
                    task.title,
                    task.guidance,
                    [step.text for step in task.steps],
                    task.done_when,
                ]
                for task in wave.tasks
            ],
        ]
        for wave in waves
    ]
    return hashlib.sha256(json.dumps(content, ensure_ascii=False).encode()).hexdigest()[:16]
