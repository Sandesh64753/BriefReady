"""Tests for the FastAPI foundation and health endpoint."""

from fastapi.testclient import TestClient

from app.main import create_app


def test_health_endpoint_returns_ok() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.get("/api/v1/health")

    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["app_name"] == "BriefReady API"
    assert payload["version"] == "0.1.0"
    assert payload["ai_provider"] in {"gemini", "groq"}
    assert isinstance(payload["ai_configured"], bool)
    assert "gemini_api_key" not in payload
    assert "groq_api_key" not in payload


def test_cors_allows_configured_frontend_origin() -> None:
    app = create_app()
    client = TestClient(app)

    response = client.options(
        "/api/v1/health",
        headers={
            "Origin": "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "http://localhost:3000"
