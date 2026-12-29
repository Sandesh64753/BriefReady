"""Comprehensive Phase 3 workflow tests covering all 10 scenarios."""

from fastapi.testclient import TestClient

from app.api.routes.analysis import get_configured_llm_provider
from app.main import create_app
from app.schemas.analysis import LLMExtractionResult
from app.schemas.project import ProjectInfo
from app.schemas.requirement import ExtractedRequirement
from app.services.llm.base import LLMProvider


class SequenceStubLLMProvider(LLMProvider):
    """Stub provider returning scripted LLMExtractionResult objects in sequence."""

    provider_name = "gemini"
    model_name = "gemini-2.5-flash"

    def __init__(self, responses: list[LLMExtractionResult]) -> None:
        self._responses = list(responses)
        self._index = 0

    async def extract_requirements(self, client_message: str) -> LLMExtractionResult:
        res = self._responses[min(self._index, len(self._responses) - 1)]
        self._index += 1
        return res


def _make_client(responses: list[LLMExtractionResult]) -> TestClient:
    app = create_app()
    stub = SequenceStubLLMProvider(responses)
    app.dependency_overrides[get_configured_llm_provider] = lambda: stub
    return TestClient(app)


def test_scenario_1_initial_request_full_pipeline() -> None:
    msg = (
        "I need a modern website for my bakery. Customers should be able to order cakes online. "
        "I need it soon and my budget is limited."
    )
    client = _make_client(
        [
            LLMExtractionResult(
                project=ProjectInfo(
                    project_type="Bakery website",
                    summary="Website for a bakery with online cake ordering.",
                    budget_mentioned="limited",
                    deadline_mentioned="soon",
                ),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Bakery website",
                        category="objective",
                        evidence="website for my bakery",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-002",
                        description="Online cake ordering",
                        category="feature",
                        evidence="order cakes online",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-003",
                        description="Launch deadline",
                        category="deadline",
                        evidence="soon",
                        initial_status="unclear",
                        ambiguity_reason="No exact date specified.",
                    ),
                    ExtractedRequirement(
                        id="REQ-004",
                        description="Limited budget",
                        category="budget",
                        evidence="budget is limited",
                        initial_status="unclear",
                        ambiguity_reason="No numeric budget range specified.",
                    ),
                ],
            )
        ]
    )

    a_res = client.post("/api/v1/analyze", json={"client_message": msg})
    assert a_res.status_code == 200
    analysis = a_res.json()
    assert len(analysis["missing_information"]) >= 2

    q_res = client.post("/api/v1/questions/generate", json={"analysis": analysis})
    assert q_res.status_code == 200
    questions = q_res.json()["questions"]
    assert any(q["priority"] == "HIGH" for q in questions)

    d_res = client.post("/api/v1/deliverables/generate", json={"analysis": analysis})
    assert d_res.status_code == 200
    deliverables = d_res.json()["deliverables"]
    assert any(d["status"] == "CONFIRMED" for d in deliverables)

    b_res = client.post(
        "/api/v1/brief/generate",
        json={"analysis": analysis, "existing_deliverables": deliverables},
    )
    assert b_res.status_code == 200
    brief = b_res.json()["brief"]
    assert brief["title"] == "Bakery website"
    assert len(brief["confirmed_requirements"]) == 2

    r_res = client.post(
        "/api/v1/ready-check",
        json={"analysis": analysis, "deliverables": deliverables, "questions": questions},
    )
    assert r_res.status_code == 200
    assert r_res.json()["status"] == "NOT_READY_TO_QUOTE"


def test_scenario_2_client_reply_clarifies_and_resolves_missing() -> None:
    orig_msg = (
        "I need a modern website for my bakery. Customers should be able to order cakes online. "
        "I need it soon and my budget is limited."
    )
    reply_msg = (
        "The website should launch by 15 February. Budget is around ₹30,000. "
        "We already have product photos."
    )

    client = _make_client(
        [
            LLMExtractionResult(
                project=ProjectInfo(
                    project_type="Bakery website",
                    budget_mentioned="limited",
                    deadline_mentioned="soon",
                ),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Bakery website",
                        category="objective",
                        evidence="website for my bakery",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-002",
                        description="Launch deadline",
                        category="deadline",
                        evidence="soon",
                        initial_status="unclear",
                    ),
                    ExtractedRequirement(
                        id="REQ-003",
                        description="Limited budget",
                        category="budget",
                        evidence="budget is limited",
                        initial_status="unclear",
                    ),
                ],
            ),
            LLMExtractionResult(
                project=ProjectInfo(
                    budget_mentioned="₹30,000",
                    deadline_mentioned="15 February",
                ),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Launch by 15 February",
                        category="deadline",
                        evidence="launch by 15 February",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-002",
                        description="Budget around ₹30,000",
                        category="budget",
                        evidence="Budget is around ₹30,000",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-003",
                        description="Product photos available",
                        category="resource",
                        evidence="already have product photos",
                        initial_status="confirmed",
                    ),
                ],
            ),
        ]
    )

    initial = client.post("/api/v1/analyze", json={"client_message": orig_msg}).json()
    reply_res = client.post(
        "/api/v1/reply/analyze",
        json={
            "original_message": orig_msg,
            "previous_analysis": initial,
            "client_reply": reply_msg,
        },
    )
    assert reply_res.status_code == 200
    body = reply_res.json()

    change_types = {c["change_type"] for c in body["changes"]}
    assert "NEWLY_CONFIRMED" in change_types
    assert "RESOLVED" in change_types

    missing_fields = {m["field_name"] for m in body["updated_analysis"]["missing_information"]}
    assert "budget" not in missing_fields
    assert "deadline" not in missing_fields
    assert "content_availability" not in missing_fields


def test_scenario_3_contradictory_reply_flagged_no_silent_overwrite() -> None:
    orig_msg = "I need a bakery website. I do not want online payments."
    reply_msg = "Actually, I want customers to pay online."

    client = _make_client(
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

    initial = client.post("/api/v1/analyze", json={"client_message": orig_msg}).json()
    reply_res = client.post(
        "/api/v1/reply/analyze",
        json={
            "original_message": orig_msg,
            "previous_analysis": initial,
            "client_reply": reply_msg,
        },
    ).json()

    reqs = reply_res["updated_analysis"]["requirements"]
    assert any(r["has_contradiction"] and r["needs_review"] for r in reqs)
    assert any(c["change_type"] == "CONFLICTED" for c in reply_res["changes"])


def test_scenario_4_and_5_partial_and_unrelated_reply() -> None:
    orig_msg = "I need a modern website for my bakery."
    client = _make_client(
        [
            LLMExtractionResult(
                project=ProjectInfo(project_type="Bakery website"),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Bakery website",
                        category="objective",
                        evidence="website for my bakery",
                        initial_status="confirmed",
                    ),
                    ExtractedRequirement(
                        id="REQ-002",
                        description="Modern design",
                        category="design",
                        evidence="modern website",
                        initial_status="unclear",
                    ),
                ],
            ),
            LLMExtractionResult(
                project=ProjectInfo(),
                requirements=[],
            ),
        ]
    )

    initial = client.post("/api/v1/analyze", json={"client_message": orig_msg}).json()
    unrelated = client.post(
        "/api/v1/reply/analyze",
        json={
            "original_message": orig_msg,
            "previous_analysis": initial,
            "client_reply": "Thank you.",
        },
    ).json()

    assert len(unrelated["updated_analysis"]["requirements"]) == 2
    assert unrelated["updated_analysis"]["requirements"][1]["status"] == "unclear"


def test_scenario_6_7_8_manual_edits_preserved_on_regeneration() -> None:
    client = _make_client(
        [
            LLMExtractionResult(
                project=ProjectInfo(project_type="Bakery website"),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Bakery website",
                        category="objective",
                        evidence="website for my bakery",
                        initial_status="confirmed",
                    )
                ],
            )
        ]
    )
    analysis = client.post(
        "/api/v1/analyze",
        json={"client_message": "I need a website for my bakery."},
    ).json()

    # Scenario 6: Question edit preserved
    q_edited = [
        {
            "id": "Q-001",
            "question_text": "Custom edited question?",
            "related_missing_id": "MISS-001",
            "priority": "HIGH",
            "reason": "Manual edit",
            "status": "pending",
            "manually_edited": True,
        }
    ]
    q_regen = client.post(
        "/api/v1/questions/generate",
        json={"analysis": analysis, "existing_questions": q_edited},
    ).json()["questions"]
    assert any(q["question_text"] == "Custom edited question?" for q in q_regen)

    # Scenario 7: Deliverable edit preserved
    d_edited = [
        {
            "id": "DEL-001",
            "name": "Custom Edited Deliverable",
            "description": "Manual",
            "supporting_requirement_ids": ["REQ-001"],
            "status": "COMPLETED",
            "manually_edited": True,
        }
    ]
    d_regen = client.post(
        "/api/v1/deliverables/generate",
        json={"analysis": analysis, "existing_deliverables": d_edited},
    ).json()["deliverables"]
    assert d_regen[0]["name"] == "Custom Edited Deliverable"

    # Scenario 8: Brief edit preserved
    brief_edited = {
        "title": "Manually Edited Title",
        "overview": "Edited overview",
        "objective": "Edited objective",
        "confirmed_requirements": ["REQ-001"],
        "confirmed_deliverables": [],
        "unclear_requirements": [],
        "missing_information": [],
        "technical_constraints": [],
        "project_dependencies": [],
        "acceptance_criteria": [],
        "open_decisions": [],
        "items_requiring_confirmation": [],
        "manually_edited": True,
    }
    b_regen = client.post(
        "/api/v1/brief/generate",
        json={"analysis": analysis, "existing_brief": brief_edited},
    ).json()["brief"]
    assert b_regen["title"] == "Manually Edited Title"


def test_scenario_9_and_10_readiness_and_human_approval() -> None:
    msg = (
        "I need a portfolio website showcasing 5 projects. "
        "Budget is $2000 and deadline is 15 March. "
        "Deliverables include live deployment and source code. "
        "Acceptance criteria: mobile responsive sign-off. "
        "Photos and bio copy are ready."
    )
    client = _make_client(
        [
            LLMExtractionResult(
                project=ProjectInfo(
                    project_type="Portfolio website",
                    budget_mentioned="$2000",
                    deadline_mentioned="15 March",
                    deliverables_mentioned=["live deployment", "source code"],
                ),
                requirements=[
                    ExtractedRequirement(
                        id="REQ-001",
                        description="Portfolio website showcasing 5 projects",
                        category="objective",
                        evidence="portfolio website showcasing 5 projects",
                        initial_status="confirmed",
                    )
                ],
            )
        ]
    )
    analysis = client.post("/api/v1/analyze", json={"client_message": msg}).json()
    # Non-blocking hosting_domain may remain missing, but must NOT block READY_TO_QUOTE
    readiness = client.post("/api/v1/ready-check", json={"analysis": analysis}).json()
    assert readiness["status"] == "READY_TO_QUOTE"

    brief = client.post("/api/v1/brief/generate", json={"analysis": analysis}).json()["brief"]
    approval_res = client.post(
        "/api/v1/brief/approve",
        json={
            "brief": brief,
            "readiness": readiness,
            "requirements": analysis["requirements"],
            "missing_information": analysis["missing_information"],
            "reviewer_label": "PM Reviewer",
        },
    )
    assert approval_res.status_code == 200
    approval_body = approval_res.json()
    assert approval_body["approved"] is True
    assert approval_body["approval"]["status"] == "approved"
    assert approval_body["approval"]["reviewed_by"] == "PM Reviewer"
