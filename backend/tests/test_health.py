"""Tests for root and health endpoints."""

from fastapi.testclient import TestClient

from app.main import create_app


def test_root_endpoint_returns_api_info() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.get("/")

    assert response.status_code == 200
    payload = response.json()
    assert payload["app_name"] == "BriefReady API"
    assert payload["phase"] == "phase_2_extraction_engine"
    assert payload["docs_url"] == "/docs"
    assert payload["health_url"] == "/health"


def test_health_endpoint_returns_ok() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.get("/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["app_name"] == "BriefReady API"
    assert payload["version"] == "0.1.0"
    assert payload["phase"] == "phase_2_extraction_engine"
    assert payload["ai_provider"] in {"gemini", "groq"}
    assert isinstance(payload["ai_configured"], bool)
    assert "gemini_api_key" not in payload
    assert "groq_api_key" not in payload


def test_docs_endpoint_is_available() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.get("/docs")
    assert response.status_code == 200


def test_cors_allows_configured_frontend_origin() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.options(
        "/health",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:3000"
