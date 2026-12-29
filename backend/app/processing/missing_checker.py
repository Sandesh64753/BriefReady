"""Deterministic missing information checker."""

import re

from app.processing.project_rules import get_rules_for_category, infer_project_category
from app.schemas.analysis import MissingInfoItem
from app.schemas.project import ProjectInfo
from app.schemas.requirement import Requirement


def _has_numeric_budget(text: str, project: ProjectInfo) -> bool:
    if project.budget_mentioned and re.search(r"\d", project.budget_mentioned):
        return True
    return bool(
        re.search(
            r"(\$|usd|eur|inr|₹)\s*[\d,]+|[\d,]+\s*(k|dollars|usd|eur|inr|rupees)",
            text,
            re.IGNORECASE,
        )
    )


def _has_concrete_deadline(text: str, project: ProjectInfo) -> bool:
    if project.deadline_mentioned and re.search(r"\d", project.deadline_mentioned):
        return True
    return bool(
        re.search(
            r"\b(\d+\s+(days?|weeks?|months?)|jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?|\d{4}-\d{2}-\d{2})\b",
            text,
            re.IGNORECASE,
        )
    )


def detect_missing_information(
    original_message: str,
    project: ProjectInfo,
    requirements: list[Requirement],
    excluded_requirements: list[Requirement],
) -> list[MissingInfoItem]:
    """Identify essential missing project information using deterministic Python rules."""
    category = infer_project_category(project.project_type, original_message)
    rules = get_rules_for_category(category)

    combined_text = " ".join(
        [
            original_message,
            *(r.description for r in requirements),
            *(r.description for r in excluded_requirements),
        ]
    ).lower()

    missing: list[MissingInfoItem] = []

    for idx, rule in enumerate(rules, start=1):
        status = "MISSING"
        if rule.field_name == "budget":
            if _has_numeric_budget(combined_text, project):
                continue
            if project.budget_mentioned:
                status = "NEEDS_CLARIFICATION"
        elif rule.field_name == "deadline":
            if _has_concrete_deadline(combined_text, project):
                continue
            if project.deadline_mentioned or project.timeline_mentioned:
                status = "NEEDS_CLARIFICATION"
        elif rule.field_name == "deliverables":
            if project.deliverables_mentioned or any(
                r.category == "deliverable" and r.status == "confirmed" for r in requirements
            ):
                continue
        elif any(kw in combined_text for kw in rule.keywords):
            # If the topic was mentioned in an unclear requirement, flag as NEEDS_CLARIFICATION
            has_unclear = any(
                r.status == "unclear" and any(kw in r.description.lower() for kw in rule.keywords)
                for r in requirements
            )
            if not has_unclear:
                continue
            status = "NEEDS_CLARIFICATION"

        missing.append(
            MissingInfoItem(
                id=f"MISS-{len(missing) + 1:03d}",
                field_name=rule.field_name,
                field=rule.field_name,
                description=rule.description,
                reason=rule.reason,
                priority=rule.priority,
                status=status,
                blocking_for_quote=rule.blocking_for_quote,
            )
        )

    return missing
