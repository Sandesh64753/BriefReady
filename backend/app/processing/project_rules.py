"""Configurable project-category rules for missing information detection."""

from dataclasses import dataclass
from typing import Literal


@dataclass(frozen=True)
class ChecklistRule:
    """Single deterministic rule for checking missing project information."""

    field_name: str
    description: str
    reason: str
    priority: Literal["HIGH", "MEDIUM", "LOW"]
    keywords: tuple[str, ...]


COMMON_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="budget",
        description="Numeric project budget or budget range",
        reason="Needed to align technical scope and architecture with financial constraints.",
        priority="HIGH",
        keywords=("$", "usd", "eur", "inr", "budget", "cost", "price"),
    ),
    ChecklistRule(
        field_name="deadline",
        description="Specific target launch date or milestone schedule",
        reason="Required to plan sprint capacity and realistic delivery dates.",
        priority="HIGH",
        keywords=("deadline", "launch date", "by ", "weeks", "months", "quarter", "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"),
    ),
    ChecklistRule(
        field_name="deliverables",
        description="Explicit list of expected final deliverables",
        reason="Ensures both client and team agree on what will be handed over.",
        priority="MEDIUM",
        keywords=("deliverable", "source code", "figma", "design", "deployment", "handover"),
    ),
    ChecklistRule(
        field_name="content_availability",
        description="Availability of copy, branding, and media assets",
        reason="Content delays are a primary cause of project timeline slippage.",
        priority="MEDIUM",
        keywords=("logo", "branding", "photos", "images", "copy", "content", "assets"),
    ),
    ChecklistRule(
        field_name="acceptance_criteria",
        description="Definition of done / acceptance criteria",
        reason="Clarifies how the client will test and approve completed work.",
        priority="LOW",
        keywords=("acceptance", "sign-off", "criteria", "testing", "approve"),
    ),
)

ECOMMERCE_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="payment_gateway",
        description="Payment processing method (e.g., Stripe, PayPal, cash on pickup)",
        reason="E-commerce and online ordering flows depend on payment gateway selection.",
        priority="HIGH",
        keywords=("stripe", "paypal", "payment", "checkout", "card", "cash on", "cod"),
    ),
    ChecklistRule(
        field_name="fulfillment_method",
        description="Order fulfillment method (delivery zones, shipping, or pickup)",
        reason="Determines checkout fields, shipping calculations, and order notifications.",
        priority="HIGH",
        keywords=("delivery", "shipping", "pickup", "pick-up", "fulfillment"),
    ),
)

WEBSITE_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="hosting_domain",
        description="Hosting and domain ownership expectations",
        reason="Clarifies whether the client has existing hosting/domain or needs setup.",
        priority="LOW",
        keywords=("hosting", "domain", "vercel", "aws", "server", "dns"),
    ),
)

WEB_APP_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="authentication",
        description="User accounts, roles, and authentication requirements",
        reason="Determines security model, login flows, and permission boundaries.",
        priority="HIGH",
        keywords=("login", "auth", "signup", "account", "role", "admin", "sso"),
    ),
    ChecklistRule(
        field_name="hosting_domain",
        description="Deployment environment and hosting preferences",
        reason="Impacts infrastructure setup and operational cost.",
        priority="MEDIUM",
        keywords=("hosting", "cloud", "aws", "vercel", "render", "docker", "server"),
    ),
)


def infer_project_category(project_type: str | None, message: str) -> str:
    """Infer a broad project category for selecting relevant missing-info rules."""
    combined = f"{project_type or ''} {message}".lower()
    if any(k in combined for k in ("shop", "store", "ecommerce", "e-commerce", "order", "cart", "bakery")):
        return "ecommerce"
    if any(k in combined for k in ("mobile app", "ios", "android")):
        return "mobile_app"
    if any(k in combined for k in ("web app", "saas", "dashboard", "portal", "platform")):
        return "web_app"
    if any(k in combined for k in ("website", "landing page", "portfolio", "blog")):
        return "website"
    return "general"


def get_rules_for_category(category: str) -> list[ChecklistRule]:
    """Return checklist rules tailored to the inferred project category."""
    rules = list(COMMON_RULES)
    if category == "ecommerce":
        rules.extend(ECOMMERCE_RULES)
        rules.extend(WEBSITE_RULES)
    elif category == "website":
        rules.extend(WEBSITE_RULES)
    elif category in {"web_app", "mobile_app"}:
        rules.extend(WEB_APP_RULES)
    return rules
