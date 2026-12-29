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
    blocking_for_quote: bool
    keywords: tuple[str, ...]


COMMON_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="budget",
        description="Numeric project budget or budget range",
        reason="Needed to align technical scope and architecture with financial constraints.",
        priority="HIGH",
        blocking_for_quote=True,
        keywords=("$", "usd", "eur", "inr", "₹", "budget", "cost", "price"),
    ),
    ChecklistRule(
        field_name="deadline",
        description="Specific target launch date or milestone schedule",
        reason="Required to plan sprint capacity and realistic delivery dates.",
        priority="HIGH",
        blocking_for_quote=True,
        keywords=(
            "deadline",
            "launch date",
            "by ",
            "weeks",
            "months",
            "quarter",
            "jan",
            "feb",
            "mar",
            "apr",
            "may",
            "jun",
            "jul",
            "aug",
            "sep",
            "oct",
            "nov",
            "dec",
        ),
    ),
    ChecklistRule(
        field_name="deliverables",
        description="Explicit list of expected final deliverables",
        reason="Ensures both client and team agree on what will be handed over.",
        priority="MEDIUM",
        blocking_for_quote=False,
        keywords=("deliverable", "source code", "figma", "design", "deployment", "handover"),
    ),
    ChecklistRule(
        field_name="content_availability",
        description="Availability of copy, branding, and product photographs",
        reason="Content delays are a primary cause of project timeline slippage.",
        priority="MEDIUM",
        blocking_for_quote=False,
        keywords=(
            "logo",
            "branding",
            "photos",
            "photographs",
            "images",
            "copy",
            "content",
            "assets",
        ),
    ),
    ChecklistRule(
        field_name="acceptance_criteria",
        description="Definition of done / acceptance criteria",
        reason="Clarifies how the client will test and approve completed work.",
        priority="LOW",
        blocking_for_quote=False,
        keywords=("acceptance", "sign-off", "criteria", "testing", "approve"),
    ),
)

ECOMMERCE_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="payment_gateway",
        description="Payment processing method (e.g., Stripe, PayPal, or pay at shop)",
        reason="Online ordering flows depend on payment method selection.",
        priority="HIGH",
        blocking_for_quote=True,
        keywords=(
            "stripe",
            "paypal",
            "payment",
            "pay online",
            "pay at",
            "checkout",
            "card",
            "cash on",
            "cod",
        ),
    ),
    ChecklistRule(
        field_name="fulfillment_method",
        description="Order fulfillment method (delivery zones, shipping, or pickup)",
        reason="Determines checkout fields, shipping calculations, and order notifications.",
        priority="HIGH",
        blocking_for_quote=True,
        keywords=("delivery", "shipping", "pickup", "pick-up", "collect", "fulfillment"),
    ),
)

WEBSITE_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="hosting_domain",
        description="Hosting and domain ownership expectations",
        reason="Clarifies whether the client has existing hosting/domain or needs setup.",
        priority="LOW",
        blocking_for_quote=False,
        keywords=("hosting", "domain", "vercel", "aws", "server", "dns"),
    ),
)

PORTFOLIO_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="portfolio_projects",
        description="List of projects/case studies and profile bio content",
        reason="Portfolio structure depends on the number and format of showcase items.",
        priority="MEDIUM",
        blocking_for_quote=True,
        keywords=("projects", "case studies", "bio", "profile", "resume", "cv", "contact"),
    ),
    ChecklistRule(
        field_name="hosting_domain",
        description="Hosting and custom domain requirements",
        reason="Clarifies whether domain registration and hosting setup are included.",
        priority="LOW",
        blocking_for_quote=False,
        keywords=("hosting", "domain", "vercel", "aws", "server", "dns"),
    ),
)

WEB_APP_RULES: tuple[ChecklistRule, ...] = (
    ChecklistRule(
        field_name="authentication",
        description="User accounts, roles, and authentication requirements",
        reason="Determines security model, login flows, and permission boundaries.",
        priority="HIGH",
        blocking_for_quote=True,
        keywords=("login", "auth", "signup", "account", "role", "admin", "sso"),
    ),
    ChecklistRule(
        field_name="hosting_domain",
        description="Deployment environment and hosting preferences",
        reason="Impacts infrastructure setup and operational cost.",
        priority="MEDIUM",
        blocking_for_quote=False,
        keywords=("hosting", "cloud", "aws", "vercel", "render", "docker", "server"),
    ),
)


def infer_project_category(project_type: str | None, message: str) -> str:
    """Infer a broad project category for selecting relevant missing-info rules."""
    combined = f"{project_type or ''} {message}".lower()
    if any(
        k in combined
        for k in ("shop", "store", "ecommerce", "e-commerce", "order", "cart", "bakery")
    ):
        return "ecommerce"
    if any(k in combined for k in ("portfolio", "personal site", "resume")):
        return "portfolio"
    if any(k in combined for k in ("mobile app", "ios", "android")):
        return "mobile_app"
    if any(k in combined for k in ("web app", "saas", "dashboard", "portal", "platform")):
        return "web_app"
    if any(k in combined for k in ("website", "landing page", "blog")):
        return "website"
    return "general"


def get_rules_for_category(category: str) -> list[ChecklistRule]:
    """Return checklist rules tailored to the inferred project category."""
    rules = list(COMMON_RULES)
    if category == "ecommerce":
        rules.extend(ECOMMERCE_RULES)
        rules.extend(WEBSITE_RULES)
    elif category == "portfolio":
        rules.extend(PORTFOLIO_RULES)
    elif category == "website":
        rules.extend(WEBSITE_RULES)
    elif category in {"web_app", "mobile_app"}:
        rules.extend(WEB_APP_RULES)
    return rules
