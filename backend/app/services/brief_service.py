"""Deterministic Python-template project brief generator."""

from app.schemas.analysis import AnalyzeResponse
from app.schemas.phase3 import DeliverableItem, ProjectBrief


def generate_project_brief(
    analysis: AnalyzeResponse,
    deliverables: list[DeliverableItem] | None = None,
    existing_brief: ProjectBrief | None = None,
) -> ProjectBrief:
    """Build a structured, scope-safe project brief from validated analysis and deliverables."""
    if existing_brief is not None and existing_brief.manually_edited:
        return existing_brief

    project = analysis.project
    title = project.project_type or "Project Scope Brief"
    overview = (
        project.summary
        or project.project_objective
        or "Project brief generated from verified client requirements."
    )
    objective = (
        project.project_objective
        or project.summary
        or "Clarify primary project objective with the client."
    )

    confirmed_reqs = [
        f'{r.id}: {r.description} (Evidence: "{r.evidence}")'
        if r.evidence
        else f"{r.id}: {r.description}"
        for r in analysis.requirements
        if r.status == "confirmed"
    ]

    unclear_reqs = [
        f"{r.id}: {r.description} — {r.clarification_reason or 'Requires clarification'}"
        for r in analysis.requirements
        if r.status == "unclear"
    ]

    deliv_list = deliverables or []
    confirmed_deliverables = [
        f"{d.id}: {d.name}" for d in deliv_list if d.status in {"CONFIRMED", "COMPLETED"}
    ]

    missing_items = [
        f"[{m.priority}] {m.description} ({m.status})"
        for m in analysis.missing_information
        if m.status != "RESOLVED"
    ]

    constraints = list(project.constraints)
    if project.budget_mentioned:
        constraints.append(f"Budget stated: {project.budget_mentioned}")
    if project.deadline_mentioned:
        constraints.append(f"Deadline stated: {project.deadline_mentioned}")
    for ex in analysis.excluded_requirements:
        constraints.append(f"Excluded ({ex.id}): {ex.description}")

    dependencies = [
        r.description for r in analysis.requirements if r.category in {"dependency", "integration"}
    ]

    acceptance_criteria = [
        r.description
        for r in analysis.requirements
        if r.category == "acceptance_criteria" and r.status == "confirmed"
    ]
    if not acceptance_criteria:
        acceptance_criteria = [
            "Acceptance criteria not supplied — requires client confirmation before sign-off."
        ]

    open_decisions = [
        *[
            f"Clarify {r.id}: {r.description}"
            for r in analysis.requirements
            if r.status == "unclear"
        ],
        *[
            f"Resolve missing {m.field_name}: {m.description}"
            for m in analysis.missing_information
            if m.blocking_for_quote
        ],
    ]

    items_requiring_confirmation = [
        *[f"{d.id}: {d.name}" for d in deliv_list if d.status == "PENDING_CONFIRMATION"],
        *[f"{r.id}: {r.description}" for r in analysis.requirements if r.needs_review],
    ]

    return ProjectBrief(
        title=title,
        overview=overview,
        objective=objective,
        confirmed_requirements=confirmed_reqs,
        confirmed_deliverables=confirmed_deliverables,
        unclear_requirements=unclear_reqs,
        missing_information=missing_items,
        technical_constraints=constraints,
        project_dependencies=dependencies,
        acceptance_criteria=acceptance_criteria,
        open_decisions=open_decisions,
        items_requiring_confirmation=items_requiring_confirmation,
        manually_edited=False,
    )
