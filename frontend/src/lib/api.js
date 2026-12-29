const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

/**
 * Perform a JSON request against the BriefReady FastAPI backend.
 */
export async function apiRequest(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const errorBody = await response.json();
      if (errorBody?.detail) {
        message =
          typeof errorBody.detail === "string"
            ? errorBody.detail
            : JSON.stringify(errorBody.detail);
      }
    } catch {
      // Ignore JSON parse errors on error responses
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Check backend service health and configured AI provider status.
 */
export async function getHealthStatus() {
  return apiRequest("/api/v1/health", { method: "GET", cache: "no-store" });
}
