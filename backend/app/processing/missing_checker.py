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
        re.search(r"(\$|usd|eur|inr)\s*\d+|\d+\s*(k|dollars|usd|eur|inr)", text, re.IGNORECASE)
    )


def _has_concrete_deadline(text: str, project: ProjectInfo) -> bool:
    if project.deadline_mentioned and re.search(r"\d", project.deadline_mentioned):
        return True
    return bool(
        re.search(
            r"\b(\d+\s+(days?|weeks?|months?)|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|\d{4}-\d{2}-\d{2})\b",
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

    for rule in rules:
        if rule.field_name == "budget":
            if _has_numeric_budget(original_message, project):
                continue
        elif rule.field_name == "deadline":
            if _has_concrete_deadline(original_message, project):
                continue
        elif rule.field_name == "deliverables":
            if project.deliverables_mentioned or any(
                r.category == "deliverable" and r.status == "confirmed" for r in requirements
            ):
                continue
        elif any(kw in combined_text for kw in rule.keywords):
            continue

        missing.append(
            MissingInfoItem(
                field_name=rule.field_name,
                description=rule.description,
                reason=rule.reason,
                priority=rule.priority,
                status="missing",
            )
        )

    return missing
