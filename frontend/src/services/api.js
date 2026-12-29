const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:8000";

const DEFAULT_TIMEOUT_MS = 10000;

export function getApiBaseUrl() {
  return API_BASE_URL;
}

/**
 * Perform a JSON HTTP request with timeout and normalized error handling.
 */
export async function apiRequest(path, options = {}) {
  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || DEFAULT_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });

    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");
    const body = isJson ? await response.json() : null;

    if (!response.ok) {
      let message = `Request failed (${response.status})`;
      if (body?.detail) {
        message =
          typeof body.detail === "string"
            ? body.detail
            : JSON.stringify(body.detail);
      }
      if (Array.isArray(body?.errors) && body.errors.length > 0) {
        message = body.errors.map((e) => e.message).join(" ");
      }
      throw new Error(message);
    }

    return body;
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Request timed out while waiting for the backend API.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

export async function getHealthStatus() {
  return apiRequest("/health", { method: "GET", cache: "no-store" });
}

export async function submitAnalysisRequest(clientMessage) {
  return apiRequest("/api/v1/analyze", {
    method: "POST",
    body: JSON.stringify({ client_message: clientMessage }),
  });
}
