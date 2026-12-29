"""Tests for Phase 1 /api/v1/analyze validation and honest response."""

from fastapi.testclient import TestClient

from app.main import create_app


def test_analyze_valid_message_returns_phase1_response() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.post(
        "/api/v1/analyze",
        json={"client_message": "   Need a bakery website with online ordering.   "},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "accepted"
    assert payload["phase"] == "phase_1_foundation"
    assert payload["engine_status"] == "pending_phase_2"
    assert payload["ai_extraction_enabled"] is False
    assert payload["character_count"] == len("Need a bakery website with online ordering.")
    assert payload["word_count"] == 7


def test_analyze_empty_or_whitespace_message_returns_422() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.post("/api/v1/analyze", json={"client_message": "    "})

    assert response.status_code == 422
    payload = response.json()
    assert "errors" in payload


def test_analyze_overlong_message_returns_422() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.post(
        "/api/v1/analyze",
        json={"client_message": "a" * 15001},
    )

    assert response.status_code == 422


def test_analyze_malformed_json_returns_422() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.post(
        "/api/v1/analyze",
        content="not-json",
        headers={"Content-Type": "application/json"},
    )

    assert response.status_code == 422
