"""End-to-end Phase 2 API tests using mocked LLM providers."""

from fastapi.testclient import TestClient

from app.api.routes.analysis import get_configured_llm_provider
from app.main import create_app
from app.schemas.analysis import LLMExtractionResult
from app.schemas.project import ProjectInfo
from app.schemas.requirement import ExtractedRequirement
from app.services.llm.base import (
    LLMInvalidOutputError,
    LLMProvider,
    LLMRateLimitError,
    LLMTimeoutError,
    parse_llm_json_output,
)


class StubLLMProvider(LLMProvider):
    provider_name = "gemini"
    model_name = "gemini-2.5-flash"

    def __init__(self, result: LLMExtractionResult | Exception) -> None:
        self._result = result

    async def extract_requirements(self, client_message: str) -> LLMExtractionResult:
        if isinstance(self._result, Exception):
            raise self._result
        return self._result


def _client_with_stub(result: LLMExtractionResult | Exception) -> TestClient:
    app = create_app()
    app.dependency_overrides[get_configured_llm_provider] = lambda: StubLLMProvider(result)
    return TestClient(app)


def test_1_clear_requirement_confirmed() -> None:
    msg = "I need a website for my bakery."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(project_type="Bakery website", summary="Website for a bakery"),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Website for bakery",
                    category="objective",
                    evidence="website for my bakery",
                    initial_status="confirmed",
                )
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["success"] is True
    assert body["requirements"][0]["status"] == "confirmed"
    assert body["requirements"][0]["evidence_status"] == "verified"
    assert body["summary"]["confirmed_count"] == 1


def test_2_ambiguous_modern_website() -> None:
    msg = "I need a modern website."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(project_type="Website"),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Website",
                    category="objective",
                    evidence="a modern website",
                    initial_status="confirmed",
                )
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    req = res.json()["requirements"][0]
    assert req["status"] == "unclear"
    assert req["needs_review"] is True


def test_3_and_4_vague_deadline_and_limited_budget() -> None:
    msg = "I need the website soon. My budget is not very big."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(
                project_type="Website",
                budget_mentioned="not very big",
                deadline_mentioned="soon",
            ),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Launch deadline",
                    category="deadline",
                    evidence="soon",
                    initial_status="unclear",
                    ambiguity_reason="No exact date provided.",
                ),
                ExtractedRequirement(
                    id="REQ-002",
                    description="Limited budget constraint",
                    category="budget",
                    evidence="My budget is not very big",
                    initial_status="unclear",
                    ambiguity_reason="No numeric budget range provided.",
                ),
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    body = res.json()
    assert all(r["status"] == "unclear" for r in body["requirements"])
    missing_fields = {m["field_name"] for m in body["missing_information"]}
    assert "budget" in missing_fields
    assert "deadline" in missing_fields


def test_5_and_12_explicit_negation_excluded_from_confirmed_scope() -> None:
    msg = "I need a bakery website, but I do not want online payment."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(project_type="Bakery website"),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Bakery website",
                    category="objective",
                    evidence="bakery website",
                    initial_status="confirmed",
                ),
                ExtractedRequirement(
                    id="REQ-002",
                    description="Online payment is required",
                    category="feature",
                    evidence="I do not want online payment",
                    initial_status="confirmed",
                ),
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    body = res.json()
    assert len(body["requirements"]) == 1
    assert body["requirements"][0]["id"] == "REQ-001"
    assert len(body["excluded_requirements"]) == 1
    assert body["excluded_requirements"][0]["is_excluded"] is True
    assert body["excluded_requirements"][0]["is_negated"] is True


def test_6_contradictory_statement_flagged_for_review() -> None:
    msg = "I need online payment, but I do not want customers to pay online."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(project_type="Website"),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Online payment",
                    category="feature",
                    evidence="I need online payment",
                    initial_status="confirmed",
                ),
                ExtractedRequirement(
                    id="REQ-002",
                    description="No online payment",
                    category="scope_boundary",
                    evidence="I do not want customers to pay online",
                    initial_status="excluded",
                    is_negated=True,
                ),
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    body = res.json()
    assert len(body["requirements"]) >= 1
    assert any(r["has_contradiction"] and r["needs_review"] for r in body["requirements"])
    assert all(r["status"] == "unclear" for r in body["requirements"])


def test_7_invented_evidence_rejected() -> None:
    msg = "I need a website for my bakery."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(project_type="Bakery website"),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Admin inventory dashboard",
                    category="feature",
                    evidence="admin dashboard with inventory tracking",
                    initial_status="confirmed",
                )
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    req = res.json()["requirements"][0]
    assert req["evidence_status"] == "not_found"
    assert req["status"] == "unclear"
    assert req["needs_review"] is True


def test_8_empty_input_returns_422() -> None:
    app = create_app()
    client = TestClient(app)
    res = client.post("/api/v1/analyze", json={"client_message": "   "})
    assert res.status_code == 422


def test_9_malformed_llm_json_raises_safe_error() -> None:
    try:
        parse_llm_json_output("{invalid json")
    except LLMInvalidOutputError as exc:
        assert "malformed json" in str(exc).lower()
    else:
        raise AssertionError("Expected LLMInvalidOutputError")


def test_10_provider_failures_handled_safely() -> None:
    timeout_client = _client_with_stub(LLMTimeoutError())
    res_timeout = timeout_client.post("/api/v1/analyze", json={"client_message": "Need a site."})
    assert res_timeout.status_code == 504

    rate_client = _client_with_stub(LLMRateLimitError())
    res_rate = rate_client.post("/api/v1/analyze", json={"client_message": "Need a site."})
    assert res_rate.status_code == 429


def test_11_partial_evidence_flagged_for_review() -> None:
    msg = "I need a bakery website with a menu page and contact form."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(project_type="Bakery website"),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Menu page and contact form",
                    category="feature",
                    evidence="menu page and interactive contact form",
                    initial_status="confirmed",
                )
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    req = res.json()["requirements"][0]
    assert req["evidence_status"] == "partially_verified"
    assert req["status"] == "unclear"
    assert req["needs_review"] is True


def test_multiple_requirements_in_one_sentence() -> None:
    msg = "We need a menu page with prices and an online order form."
    client = _client_with_stub(
        LLMExtractionResult(
            project=ProjectInfo(project_type="Bakery website"),
            requirements=[
                ExtractedRequirement(
                    id="REQ-001",
                    description="Menu page with prices",
                    category="feature",
                    evidence="menu page with prices",
                    initial_status="confirmed",
                ),
                ExtractedRequirement(
                    id="REQ-002",
                    description="Online order form",
                    category="feature",
                    evidence="online order form",
                    initial_status="confirmed",
                ),
            ],
        )
    )
    res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert res.status_code == 200
    body = res.json()
    assert body["summary"]["confirmed_count"] == 2
