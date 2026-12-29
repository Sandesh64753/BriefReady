"""30-case multi-industry evaluation suite for evidence, negation, contradiction & classification."""

import pytest

from app.schemas.analysis import LLMExtractionResult
from app.schemas.project import ProjectInfo
from app.schemas.requirement import ExtractedRequirement
from app.services.analysis_service import analyze_client_message
from app.services.llm.base import LLMProvider


class EvalStubProvider(LLMProvider):
    provider_name = "gemini"
    model_name = "gemini-2.5-flash"

    def __init__(self, result: LLMExtractionResult) -> None:
        self._result = result

    async def extract_requirements(self, client_message: str) -> LLMExtractionResult:
        return self._result


def _req(
    req_id: str,
    desc: str,
    cat: str,
    ev: str | None,
    init: str = "confirmed",
    neg: bool = False,
) -> ExtractedRequirement:
    return ExtractedRequirement(
        id=req_id,
        description=desc,
        category=cat,
        evidence=ev,
        initial_status=init,
        is_negated=neg,
    )


# 30 cases across 10 industries:
# (case_id, industry, message, extraction, expected_confirmed, expected_unclear, expected_excluded, expect_contradiction, expect_missing)
EVAL_DATASET = [
    # 1. Bakery websites (3)
    (
        "EVAL-01",
        "bakery",
        "I need a website for my bakery with a menu page.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Bakery website"),
            requirements=[
                _req("REQ-001", "Bakery website", "objective", "website for my bakery"),
                _req("REQ-002", "Menu page", "feature", "menu page"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-02",
        "bakery",
        "I need a modern bakery site soon and my budget is limited.",
        LLMExtractionResult(
            project=ProjectInfo(
                project_type="Bakery website", budget_mentioned="limited", deadline_mentioned="soon"
            ),
            requirements=[
                _req("REQ-001", "Modern bakery site", "design", "modern bakery site", "unclear"),
                _req("REQ-002", "Launch soon", "deadline", "soon", "unclear"),
                _req("REQ-003", "Limited budget", "budget", "budget is limited", "unclear"),
            ],
        ),
        0,
        3,
        0,
        False,
        True,
    ),
    (
        "EVAL-03",
        "bakery",
        "I want a bakery website, but I do not want online payments.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Bakery website"),
            requirements=[
                _req("REQ-001", "Bakery website", "objective", "bakery website"),
                _req(
                    "REQ-002",
                    "Online payments",
                    "feature",
                    "I do not want online payments",
                    "confirmed",
                ),
            ],
        ),
        1,
        0,
        1,
        False,
        True,
    ),
    # 2. E-commerce websites (3)
    (
        "EVAL-04",
        "ecommerce",
        "Build an e-commerce store with product catalog and Stripe checkout.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="E-commerce store"),
            requirements=[
                _req("REQ-001", "Product catalog", "feature", "product catalog"),
                _req("REQ-002", "Stripe checkout", "integration", "Stripe checkout"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-05",
        "ecommerce",
        "Customers need online payment, but I do not want customers to pay online.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="E-commerce store"),
            requirements=[
                _req("REQ-001", "Online payment", "feature", "Customers need online payment"),
                _req(
                    "REQ-002",
                    "No online payment",
                    "scope_boundary",
                    "I do not want customers to pay online",
                    "excluded",
                    True,
                ),
            ],
        ),
        0,
        2,
        0,
        True,
        True,
    ),
    (
        "EVAL-06",
        "ecommerce",
        "I need a clothing shop website.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Clothing shop"),
            requirements=[
                _req("REQ-001", "Clothing shop website", "objective", "clothing shop website"),
                _req(
                    "REQ-002",
                    "AI recommendation engine",
                    "feature",
                    "machine learning recommendations",
                ),
            ],
        ),
        1,
        1,
        0,
        False,
        True,
    ),
    # 3. Portfolio websites (3)
    (
        "EVAL-07",
        "portfolio",
        "I need a portfolio website showing my 6 design projects and a contact form.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Portfolio website"),
            requirements=[
                _req("REQ-001", "Portfolio website", "objective", "portfolio website"),
                _req("REQ-002", "Contact form", "feature", "contact form"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-08",
        "portfolio",
        "Make my portfolio look modern and nice.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Portfolio website"),
            requirements=[
                _req("REQ-001", "Modern and nice design", "design", "look modern and nice"),
            ],
        ),
        0,
        1,
        0,
        False,
        True,
    ),
    (
        "EVAL-09",
        "portfolio",
        "Build a portfolio site; no blog is required.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Portfolio website"),
            requirements=[
                _req("REQ-001", "Portfolio site", "objective", "portfolio site"),
                _req("REQ-002", "Blog", "feature", "no blog is required", "excluded", True),
            ],
        ),
        1,
        0,
        1,
        False,
        True,
    ),
    # 4. College management systems (3)
    (
        "EVAL-10",
        "college_management",
        "We need a college management system for student attendance and exam grades.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="College management web app"),
            requirements=[
                _req("REQ-001", "Student attendance tracking", "functional", "student attendance"),
                _req("REQ-002", "Exam grades module", "functional", "exam grades"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-11",
        "college_management",
        "Build a college portal, without any parent login.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="College portal"),
            requirements=[
                _req("REQ-001", "College portal", "objective", "college portal"),
                _req(
                    "REQ-002",
                    "Parent login",
                    "feature",
                    "without any parent login",
                    "excluded",
                    True,
                ),
            ],
        ),
        1,
        0,
        1,
        False,
        True,
    ),
    (
        "EVAL-12",
        "college_management",
        "We need a campus platform ASAP.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="College platform", deadline_mentioned="ASAP"),
            requirements=[
                _req("REQ-001", "Campus platform", "objective", "campus platform"),
                _req("REQ-002", "Deadline ASAP", "deadline", "ASAP", "unclear"),
            ],
        ),
        1,
        1,
        0,
        False,
        True,
    ),
    # 5. Hospital management systems (3)
    (
        "EVAL-13",
        "hospital_management",
        "Create a hospital management portal with patient appointment booking.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Hospital management portal"),
            requirements=[
                _req(
                    "REQ-001",
                    "Patient appointment booking",
                    "functional",
                    "patient appointment booking",
                ),
            ],
        ),
        1,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-14",
        "hospital_management",
        "Need a clinic portal with doctor schedules and billing.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Clinic portal"),
            requirements=[
                _req("REQ-001", "Doctor schedules", "functional", "doctor schedules"),
                _req(
                    "REQ-002",
                    "Automated insurance claims",
                    "integration",
                    "insurance billing and claims",
                ),
            ],
        ),
        1,
        1,
        0,
        False,
        True,
    ),
    (
        "EVAL-15",
        "hospital_management",
        "We need patient login functionality, but no login functionality is required.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Hospital portal"),
            requirements=[
                _req("REQ-001", "Patient login", "feature", "need patient login functionality"),
                _req(
                    "REQ-002",
                    "No login",
                    "scope_boundary",
                    "no login functionality is required",
                    "excluded",
                    True,
                ),
            ],
        ),
        0,
        2,
        0,
        True,
        True,
    ),
    # 6. Mobile applications (3)
    (
        "EVAL-16",
        "mobile_app",
        "We want a fitness mobile app for iOS and Android.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Fitness mobile app"),
            requirements=[
                _req(
                    "REQ-001",
                    "iOS and Android mobile app",
                    "objective",
                    "fitness mobile app for iOS and Android",
                ),
            ],
        ),
        1,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-17",
        "mobile_app",
        "Build a delivery tracking app. We don't need a web admin dashboard.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Delivery mobile app"),
            requirements=[
                _req("REQ-001", "Delivery tracking app", "objective", "delivery tracking app"),
                _req(
                    "REQ-002",
                    "Web admin dashboard",
                    "feature",
                    "don't need a web admin dashboard",
                    "excluded",
                    True,
                ),
            ],
        ),
        1,
        0,
        1,
        False,
        True,
    ),
    (
        "EVAL-18",
        "mobile_app",
        "Need a simple mobile app in a small budget.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Mobile app", budget_mentioned="small budget"),
            requirements=[
                _req("REQ-001", "Simple mobile app", "objective", "simple mobile app"),
                _req("REQ-002", "Small budget", "budget", "small budget", "unclear"),
            ],
        ),
        0,
        2,
        0,
        False,
        True,
    ),
    # 7. Inventory management systems (3)
    (
        "EVAL-19",
        "inventory",
        "Build an inventory management dashboard with barcode scanning.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Inventory web app"),
            requirements=[
                _req(
                    "REQ-001", "Inventory dashboard", "objective", "inventory management dashboard"
                ),
                _req("REQ-002", "Barcode scanning", "feature", "barcode scanning"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-20",
        "inventory",
        "We need stock alerts for our warehouse.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Inventory system"),
            requirements=[
                _req("REQ-001", "Stock alerts", "feature", "stock alerts"),
                _req("REQ-002", "SAP ERP sync", "integration", "real-time SAP ERP synchronization"),
            ],
        ),
        1,
        1,
        0,
        False,
        True,
    ),
    (
        "EVAL-21",
        "inventory",
        "Track warehouse items, budget is $5000, deadline is 30 April.",
        LLMExtractionResult(
            project=ProjectInfo(
                project_type="Inventory system",
                budget_mentioned="$5000",
                deadline_mentioned="30 April",
            ),
            requirements=[
                _req("REQ-001", "Track warehouse items", "functional", "Track warehouse items"),
            ],
        ),
        1,
        0,
        0,
        False,
        True,
    ),
    # 8. Business automation software (3)
    (
        "EVAL-22",
        "automation",
        "Automate weekly invoice PDF generation and email dispatch.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Business automation platform"),
            requirements=[
                _req(
                    "REQ-001",
                    "Weekly invoice PDF generation",
                    "functional",
                    "weekly invoice PDF generation",
                ),
                _req("REQ-002", "Email dispatch", "functional", "email dispatch"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-23",
        "automation",
        "Automate our workflow, maybe add Slack alerts later.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Business automation"),
            requirements=[
                _req("REQ-001", "Slack alerts", "integration", "maybe add Slack alerts later"),
            ],
        ),
        0,
        1,
        0,
        False,
        True,
    ),
    (
        "EVAL-24",
        "automation",
        "Build a CRM sync tool; the tool should not include advertisements.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Automation tool"),
            requirements=[
                _req("REQ-001", "CRM sync tool", "objective", "CRM sync tool"),
                _req(
                    "REQ-002",
                    "Advertisements",
                    "scope_boundary",
                    "should not include advertisements",
                    "excluded",
                    True,
                ),
            ],
        ),
        1,
        0,
        1,
        False,
        True,
    ),
    # 9. Educational platforms (3)
    (
        "EVAL-25",
        "education",
        "Build an educational platform with video courses and quizzes.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Educational platform"),
            requirements=[
                _req("REQ-001", "Video courses", "feature", "video courses"),
                _req("REQ-002", "Quizzes", "feature", "quizzes"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-26",
        "education",
        "Students need live chat, but live chat is not necessary.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Educational platform"),
            requirements=[
                _req("REQ-001", "Live chat", "feature", "need live chat"),
                _req(
                    "REQ-002",
                    "No live chat",
                    "scope_boundary",
                    "live chat is not necessary",
                    "excluded",
                    True,
                ),
            ],
        ),
        0,
        2,
        0,
        True,
        True,
    ),
    (
        "EVAL-27",
        "education",
        "Need a good learning portal with flexible timeline.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Learning portal", timeline_mentioned="flexible"),
            requirements=[
                _req("REQ-001", "Good learning portal", "design", "good learning portal"),
                _req("REQ-002", "Flexible timeline", "timeline", "flexible timeline"),
            ],
        ),
        0,
        2,
        0,
        False,
        True,
    ),
    # 10. Service-based websites (3)
    (
        "EVAL-28",
        "service_website",
        "I need a plumbing service website with a service list and quote request form.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Plumbing service website"),
            requirements=[
                _req("REQ-001", "Service list", "feature", "service list"),
                _req("REQ-002", "Quote request form", "feature", "quote request form"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-29",
        "service_website",
        "Create a dental clinic website with appointment form and Google Maps.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Dental clinic website"),
            requirements=[
                _req("REQ-001", "Appointment form", "feature", "appointment form"),
                _req("REQ-002", "Google Maps", "integration", "Google Maps"),
            ],
        ),
        2,
        0,
        0,
        False,
        True,
    ),
    (
        "EVAL-30",
        "service_website",
        "Build a consulting website without any client testimonials.",
        LLMExtractionResult(
            project=ProjectInfo(project_type="Consulting website"),
            requirements=[
                _req("REQ-001", "Consulting website", "objective", "consulting website"),
                _req(
                    "REQ-002",
                    "Client testimonials",
                    "feature",
                    "without any client testimonials",
                    "excluded",
                    True,
                ),
            ],
        ),
        1,
        0,
        1,
        False,
        True,
    ),
]


@pytest.mark.asyncio
@pytest.mark.parametrize(
    "case_id,industry,message,extraction,exp_conf,exp_unclear,exp_excl,exp_contra,exp_missing",
    EVAL_DATASET,
)
async def test_30_case_evaluation_dataset(
    case_id: str,
    industry: str,
    message: str,
    extraction: LLMExtractionResult,
    exp_conf: int,
    exp_unclear: int,
    exp_excl: int,
    exp_contra: bool,
    exp_missing: bool,
) -> None:
    """Verify deterministic evidence, negation, contradiction, and classification across 30 cases."""
    result = await analyze_client_message(message, EvalStubProvider(extraction))

    assert result.summary.confirmed_count == exp_conf, f"{case_id} ({industry}) confirmed mismatch"
    assert result.summary.unclear_count == exp_unclear, f"{case_id} ({industry}) unclear mismatch"
    assert result.summary.excluded_count == exp_excl, f"{case_id} ({industry}) excluded mismatch"
    assert any(r.has_contradiction for r in result.requirements) is exp_contra, (
        f"{case_id} ({industry}) contradiction mismatch"
    )
    assert (len(result.missing_information) > 0) is exp_missing
