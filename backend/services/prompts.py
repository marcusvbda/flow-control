"""The prompts that the AI providers receive.

The text of each prompt is a markdown file in backend/prompts/, so that it can be edited without
touching any code. The parts that change are written as {{name}} and are filled in here.
"""

import re
from pathlib import Path

from . import context, flows, projects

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


def plan_prompt(project_id: str, flow_id: str) -> str:
    """The prompt that asks the AI to split a flow into waves of tasks and to write the plan."""
    project = projects.get_project(project_id)
    flow = flows.get_flow(project_id, flow_id)
    folder = flows.flow_folder(project_id, flow_id)
    # The default content of the plan: the same shape for every flow.
    plan_template = _render("plan-template", {"flow_name": flow.name})
    return _render(
        "plan",
        {
            "project_name": project["name"],
            "project_folder": projects.project_code_folder(project_id),
            "project_description": project.get("description", "").strip(),
            "flow_name": flow.name,
            "flow_folder": str(folder),
            "flow_description": flow.description.strip(),
            "context_folder": str(projects.project_context_folder(project_id)),
            "context_base": _context_base(project_id),
            "plan_file": str(folder / flows.PLAN_FILE),
            "plan_template": plan_template.strip(),
        },
    )
