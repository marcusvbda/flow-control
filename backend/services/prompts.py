"""The prompts that the AI providers receive.

The text of each prompt is a markdown file in backend/prompts/, so that it can be edited without
touching any code. The parts that change are written as {{name}} and are filled in here.
"""

import re
from pathlib import Path

from . import context, flows, projects
from .plan import Task, Wave

PROMPTS_FOLDER = Path(__file__).resolve().parent.parent / "prompts"
PLACEHOLDER = re.compile(r"\{\{(\w+)\}\}")


def _render(template_name: str, values: dict[str, str]) -> str:
    """The template with each {{name}} replaced. A name that has no value is left as it is.

    The template is read once: a {{name}} inside a value (such as a description that talks
    about templates) is text, and it is not replaced.
    """
    template = (PROMPTS_FOLDER / f"{template_name}.md").read_text(encoding="utf-8")
    return PLACEHOLDER.sub(lambda match: values.get(match.group(1), match.group(0)), template)


def _context_base(project_id: str) -> str:
    items = context.list_items(project_id)
    if not items:
        return "(The project has no context base items.)"
    folder = projects.project_context_folder(project_id)
    return "\n\n".join(
        f"### {item.name}\n\nFile: {folder / (item.id + context.EXTENSION)}\n\n{item.content.strip()}"
        for item in items
    )


def _project_values(project_id: str) -> dict[str, str]:
    """What every prompt says: the project and its context base."""
    project = projects.get_project(project_id)
    return {
        "project_name": project["name"],
        "project_folder": projects.project_code_folder(project_id),
        "project_description": project.get("description", "").strip(),
        "context_folder": str(projects.project_context_folder(project_id)),
        "context_base": _context_base(project_id),
    }


def _common_values(project_id: str, flow_id: str) -> dict[str, str]:
    """What the prompts of a flow say: the project, the flow and the context base."""
    flow = flows.get_flow(project_id, flow_id)
    folder = flows.flow_folder(project_id, flow_id)
    return {
        **_project_values(project_id),
        "flow_name": flow.name,
        "flow_folder": str(folder),
        "flow_description": flow.description.strip(),
        "plan_file": str(folder / flows.PLAN_FILE),
    }


def _outline(waves: list[Wave], task_id: str) -> str:
    """The whole plan in short, with where the task is."""
    blocks = []
    for wave in waves:
        lines = [f"Wave {wave.id}: {wave.title}"]
        if wave.goal:
            lines.append(f"Goal: {wave.goal}")
        for task in wave.tasks:
            mark = (
                "your task" if task.id == task_id else "done" if task.status == "done" else "todo"
            )
            lines.append(f"- [{mark}] Task {task.id}: {task.title}")
        blocks.append("\n".join(lines))
    return "\n\n".join(blocks)


def _task_text(task: Task) -> str:
    parts = [f"### Task {task.id}: {task.title}"]
    if task.guidance:
        parts.append(f"**Guidance**\n\n{task.guidance}")
    if task.steps:
        steps = "\n".join(f"- [{'x' if step.done else ' '}] {step.text}" for step in task.steps)
        parts.append(f"**Steps**\n\n{steps}")
    if task.done_when:
        conditions = "\n".join(f"- {condition}" for condition in task.done_when)
        parts.append(f"**Done when**\n\n{conditions}")
    return "\n\n".join(parts)


def action_prompt(project_id: str, name: str, content: str, done_file: Path) -> str:
    """The prompt that asks the AI to carry out an action on the project. "done_file" is what it
    writes when it ends, so that the app knows."""
    values = _project_values(project_id)
    return _render(
        "action",
        {
            **values,
            "action_name": name,
            "action": content,
            "done_file": str(done_file),
        },
    )


def task_prompt(project_id: str, flow_id: str, task_id: str) -> str:
    """The prompt that asks the AI to do one task of the plan. It stands alone: what the project
    is, where the task is in the plan and what has to be done."""
    waves = flows.get_flow(project_id, flow_id).waves
    task = next(task for wave in waves for task in wave.tasks if task.id == task_id)
    values = _common_values(project_id, flow_id)
    return _render(
        "task", {**values, "outline": _outline(waves, task_id), "task": _task_text(task)}
    )


def changes_prompt(project_id: str, flow_id: str, request: str, done_file: Path) -> str:
    """The prompt that asks the AI to change what a flow did, as the user asked after reviewing
    the code. "done_file" is what it writes when it ends."""
    values = _common_values(project_id, flow_id)
    return _render("changes", {**values, "request": request, "done_file": str(done_file)})


def plan_prompt(project_id: str, flow_id: str, feedback: str = "") -> str:
    """The prompt that asks the AI to split a flow into waves of tasks and to write the plan. With
    "feedback", it asks to change the plan that is there, as the user says."""
    values = _common_values(project_id, flow_id)
    # The default content of the plan: the same shape for every flow.
    template = _render("plan-template", {"flow_name": values["flow_name"]})
    prompt = _render("plan", {**values, "plan_template": template.strip()})
    plan_file = flows.flow_folder(project_id, flow_id) / flows.PLAN_FILE
    if not feedback or not plan_file.is_file():
        return prompt
    current = plan_file.read_text(encoding="utf-8").strip()
    replan = _render("replan", {"feedback": feedback, "current_plan": current})
    return f"{prompt.strip()}\n\n{replan}"
