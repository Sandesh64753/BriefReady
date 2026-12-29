"""Tests for stateless conversation context reconstruction and follow-up processing."""

from fastapi.testclient import TestClient

from app.api.routes.analysis import get_configured_llm_provider
from app.main import create_app
from app.schemas.analysis import LLMExtractionResult
from app.schemas.project import ProjectInfo
from app.schemas.requirement import ExtractedRequirement
from app.services.llm.base import LLMProvider


class ContextRecordingStubProvider(LLMProvider):
    """Stub LLM provider that records received context_summary strings."""

    provider_name = "groq"
    model_name = "llama-3.3-70b-versatile"

    def __init__(self, responses: list[LLMExtractionResult]) -> None:
        self._responses = list(responses)
        self._idx = 0
        self.received_contexts: list[str | None] = []

    async def extract_requirements(
        self,
        client_message: str,
        context_summary: str | None = None,
    ) -> LLMExtractionResult:
        self.received_contexts.append(context_summary)
        res = self._responses[min(self._idx, len(self._responses) - 1)]
        self._idx += 1
        return res


def _client_with_recorder(
    responses: list[LLMExtractionResult],
) -> tuple[TestClient, ContextRecordingStubProvider]:
    app = create_app()
    stub = ContextRecordingStubProvider(responses)
    app.dependency_overrides[get_configured_llm_provider] = lambda: stub
    return TestClient(app), stub


def test_conversation_context_recovery_after_days() -> None:
    initial_msg = (
        "I want to build an e-commerce website for my clothing brand. "
        "I want product listings, shopping cart, and a modern design. "
        "I have not decided the payment gateway or delivery method yet."
    )
    followup_msg = (
        "We decided to use Razorpay for payments. We will manage deliveries ourselves. "
        "Our budget is ₹50,000 and we want to launch by 15 February 2027."
    )

    client, stub = _client_with_recorder(
        [
            LLMExtractionResult(
                project=ProjectInfo(project_type="Clothing e-commerce website"),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Clothing e-commerce website",
                        category="objective",
                        evidence="e-commerce website for my clothing brand",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-002",
                        description="Product listings and shopping cart",
                        category="feature",
                        evidence="product listings, shopping cart",
                        initial_status="confirmed",
                    ),
                ],
            ),
            LLMExtractionResult(
                project=ProjectInfo(
                    budget_mentioned="₹50,000",
                    deadline_mentioned="15 February 2027",
                ),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Razorpay payment gateway",
                        category="integration",
                        evidence="use Razorpay for payments",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-002",
                        description="Self-managed delivery",
                        category="functional",
                        evidence="manage deliveries ourselves",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-003",
                        description="Budget ₹50,000",
                        category="budget",
                        evidence="budget is ₹50,000",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-004",
                        description="Launch by 15 February 2027",
                        category="deadline",
                        evidence="launch by 15 February 2027",
                        initial_status="confirmed",
                    ),
                ],
            ),
        ]
    )

    initial_analysis = client.post("/api/v1/analyze", json={"client_message": initial_msg}).json()
    questions = client.post(
        "/api/v1/questions/generate", json={"analysis": initial_analysis}
    ).json()["questions"]

    ctx_payload = {
        "conversation_id": "conv_clothing_001",
        "project_title": "Clothing Brand Store",
        "original_requirements": initial_msg,
        "previous_messages": [
            {
                "id": "msg_1",
                "conversation_id": "conv_clothing_001",
                "role": "user",
                "content": initial_msg,
                "timestamp": "2026-12-26T10:00:00Z",
                "message_type": "CLIENT_REQUIREMENT",
                "analysis_version": 1,
            }
        ],
        "previous_analysis": initial_analysis,
        "questions": questions,
        "deliverables": [],
        "new_message": followup_msg,
    }

    ctx_summary = client.post("/api/v1/conversations/context", json=ctx_payload)
    assert ctx_summary.status_code == 200
    assert "Clothing Brand Store" in ctx_summary.json()["context_prompt_preview"]

    msg_res = client.post("/api/v1/conversations/message", json=ctx_payload)
    assert msg_res.status_code == 200
    body = msg_res.json()

    # Verify LLM received reconstructed project context
    assert stub.received_contexts[1] is not None
    assert "Clothing e-commerce website" in stub.received_contexts[1]

    # Verify previously confirmed requirements remain intact + new ones added
    descriptions = {r["description"] for r in body["updated_analysis"]["requirements"]}
    assert "Clothing e-commerce website" in descriptions
    assert "Razorpay payment gateway" in descriptions

    # Verify missing items resolved
    missing_fields = {m["field_name"] for m in body["updated_analysis"]["missing_information"]}
    assert "payment_gateway" not in missing_fields
    assert "budget" not in missing_fields
    assert "deadline" not in missing_fields
    assert body["message_relationship"] in {"answer_to_question", "new_requirement"}


def test_conversation_contradiction_and_isolation() -> None:
    orig_msg = "I need a bakery website. I do not want online payments."
    client, _ = _client_with_recorder(
        [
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
                        description="Online payments excluded",
                        category="scope_boundary",
                        evidence="I do not want online payments",
                        initial_status="excluded",
                        is_negated=True,
                    ),
                ],
            ),
            LLMExtractionResult(
                project=ProjectInfo(),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Customers pay online",
                        category="feature",
                        evidence="want customers to pay online",
                        initial_status="confirmed",
                    )
                ],
            ),
        ]
    )

    init_analysis = client.post("/api/v1/analyze", json={"client_message": orig_msg}).json()
    res = client.post(
        "/api/v1/conversations/message",
        json={
            "conversation_id": "conv_bakery_iso",
            "project_title": "Bakery",
            "original_requirements": orig_msg,
            "previous_messages": [],
            "previous_analysis": init_analysis,
            "new_message": "Actually, I want customers to pay online.",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["message_relationship"] == "contradiction"
    assert any(r["has_contradiction"] for r in body["updated_analysis"]["requirements"])


def test_conversation_unrelated_message_preserves_scope() -> None:
    orig_msg = "I need a portfolio website."
    client, _ = _client_with_recorder(
        [
            LLMExtractionResult(
                project=ProjectInfo(project_type="Portfolio website"),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Portfolio website",
                        category="objective",
                        evidence="portfolio website",
                        initial_status="confirmed",
                    )
                ],
            ),
            LLMExtractionResult(project=ProjectInfo(), requirements=[]),
        ]
    )
    init_analysis = client.post("/api/v1/analyze", json={"client_message": orig_msg}).json()
    res = client.post(
        "/api/v1/conversations/message",
        json={
            "conversation_id": "conv_portfolio",
            "project_title": "Portfolio",
            "original_requirements": orig_msg,
            "previous_messages": [],
            "previous_analysis": init_analysis,
            "new_message": "Thank you!",
        },
    )
    assert res.status_code == 200
    body = res.json()
    assert body["message_relationship"] == "unrelated"
    assert len(body["updated_analysis"]["requirements"]) == 1
