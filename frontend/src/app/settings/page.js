"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import Button from "@/components/common/Button";
import AppLayout from "@/components/layout/AppLayout";
import { getApiBaseUrl, getHealthStatus } from "@/services/api";

export default function SettingsPage() {
  const [health, setHealth] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function refreshHealth() {
    setLoading(true);
    setError("");
    try {
      const data = await getHealthStatus();
      setHealth(data);
    } catch (err) {
      setError(err.message || "Unable to reach backend API.");
      setHealth(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    async function loadInitialHealth() {
      try {
        const data = await getHealthStatus();
        if (active) {
          setHealth(data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to reach backend API.");
          setHealth(null);
        }
      }
    }
    loadInitialHealth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <AppLayout title="Settings">
      <div className="space-y-6">
        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Backend API Connection
              </h2>
              <p className="text-xs text-slate-600">
                Live status from the FastAPI backend configured via{" "}
                <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[11px]">
                  NEXT_PUBLIC_API_URL
                </code>
                .
              </p>
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={refreshHealth}
              disabled={loading}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              />
              Refresh Status
            </Button>
          </div>

          <dl className="grid gap-3 border-t border-slate-100 pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">Configured API URL</dt>
              <dd className="font-mono text-xs font-medium text-slate-900">
                {getApiBaseUrl()}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Service Status</dt>
              <dd className="text-xs font-medium text-slate-900">
                {health ? `${health.status.toUpperCase()} (${health.phase})` : error || "Checking..."}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Active AI Provider</dt>
              <dd className="text-xs font-medium text-slate-900">
                {health ? health.ai_provider.toUpperCase() : "Unavailable"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Backend Provider Key</dt>
              <dd className="text-xs font-medium text-slate-900">
                {health
                  ? health.ai_configured
                    ? "Configured on backend"
                    : "Not configured yet (Phase 2)"
                  : "Unavailable"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-2">
          <h2 className="text-base font-semibold text-slate-900">
            Privacy &amp; Data Handling
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600">
            <li>No database is used in the BriefReady MVP.</li>
            <li>Original client request text is never logged on the server.</li>
            <li>AI provider API keys remain strictly on the backend.</li>
          </ul>
        </section>
      </div>
    </AppLayout>
  );
}
