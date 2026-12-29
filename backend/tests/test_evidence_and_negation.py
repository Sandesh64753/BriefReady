"""Unit tests for deterministic evidence matching, negation, contradiction, and missing checks."""

from app.processing.contradiction_detector import detect_contradictions
from app.processing.evidence_matcher import verify_evidence
from app.processing.missing_checker import detect_missing_information
from app.processing.negation_detector import detect_negation
from app.schemas.project import ProjectInfo


def test_evidence_exact_and_whitespace_punctuation_normalization() -> None:
    msg = "Hello! I need a   modern website, for my bakery."
    exact = verify_evidence("website, for my bakery", msg)
    assert exact.status == "verified"
    assert exact.similarity_score == 1.0

    normalized = verify_evidence("modern website for my bakery", msg)
    assert normalized.status == "verified"
    assert normalized.similarity_score >= 0.95


def test_evidence_partial_and_invented_rejection() -> None:
    msg = "I need a website for my bakery with a menu page."

    partial = verify_evidence("website for my bakery with a full catalog page", msg)
    assert partial.status == "partially_verified"

    invented = verify_evidence("integration with Stripe and inventory dashboard", msg)
    assert invented.status == "not_found"


def test_negation_patterns() -> None:
    samples = [
        "I do not want online payments.",
        "No login functionality is required.",
        "The website should not include advertisements.",
        "We don't need a mobile application.",
        "Payment integration is not necessary.",
    ]
    for sample in samples:
        is_neg, reason = detect_negation(sample, sample, sample)
        assert is_neg is True, f"Failed to detect negation in: {sample}"
        assert reason is not None


def test_uncertainty_phrase_not_misclassified_as_exclusion() -> None:
    msg = "My budget is not very big and I am not sure about delivery."
    is_neg, _ = detect_negation("not very big", "not very big", msg)
    assert is_neg is False


def test_contradiction_detection() -> None:
    msg = "I need online payment, but I do not want customers to pay online."
    items = [
        {
            "id": "REQ-001",
            "description": "Online payment is required",
            "evidence": "I need online payment",
            "is_negated": False,
        },
        {
            "id": "REQ-002",
            "description": "No online payment",
            "evidence": "I do not want customers to pay online",
            "is_negated": True,
        },
    ]
    conflicts = detect_contradictions(items, msg)
    assert "REQ-001" in conflicts
    assert "REQ-002" in conflicts


def test_missing_information_varies_by_project_category() -> None:
    portfolio_msg = "I need a portfolio website."
    portfolio_missing = detect_missing_information(
        portfolio_msg,
        ProjectInfo(project_type="Portfolio website"),
        [],
        [],
    )
    portfolio_fields = {m.field_name for m in portfolio_missing}
    assert "payment_gateway" not in portfolio_fields
    assert "budget" in portfolio_fields

    ecom_msg = "I need an online store for my bakery."
    ecom_missing = detect_missing_information(
        ecom_msg,
        ProjectInfo(project_type="Bakery ecommerce store"),
        [],
        [],
    )
    ecom_fields = {m.field_name for m in ecom_missing}
    assert "payment_gateway" in ecom_fields
    assert "fulfillment_method" in ecom_fields
