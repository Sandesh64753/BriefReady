"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import PrivacyBanner from "@/components/PrivacyBanner";
import StatusBadge from "@/components/StatusBadge";
import { getHealthStatus } from "@/lib/api";

const CLASSIFICATION_GUIDE = [
  {
    status: "CONFIRMED",
    description: "Explicitly supported by an exact quote in the client message.",
  },
  {
    status: "UNCLEAR",
    description: "Mentioned by the client, but ambiguous, negated, or needs clarification.",
  },
  {
    status: "MISSING",
    description: "Essential project information not provided in the message.",
  },
];

export default function Home() {
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState("");
  const [clientMessage, setClientMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadHealth() {
      try {
        const data = await getHealthStatus();
        if (active) {
          setHealth(data);
          setHealthError("");
        }
      } catch (err) {
        if (active) {
          setHealthError(err.message || "Unable to reach backend API.");
        }
      }
    }

    loadHealth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header health={health} healthError={healthError} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8 space-y-6">
        <PrivacyBanner aiProvider={health?.ai_provider} />

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                1. Original Client Message
              </h2>
              <span className="text-xs text-slate-500">
                {clientMessage.length} chars
              </span>
            </div>

            <textarea
              value={clientMessage}
              onChange={(e) => setClientMessage(e.target.value)}
              rows={10}
              placeholder="Paste the client's email, chat message, or project inquiry here..."
              className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-slate-500">
                Analysis pipeline will be connected in Phase 2.
              </p>
              <button
                type="button"
                disabled
                className="rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white opacity-50 cursor-not-allowed"
              >
                Analyze Brief (Phase 2)
              </button>
            </div>
          </section>

          <aside className="lg:col-span-5 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
              <h2 className="text-base font-semibold text-slate-900">
                Requirement Classification
              </h2>
              <ul className="space-y-3">
                {CLASSIFICATION_GUIDE.map((item) => (
                  <li key={item.status} className="space-y-1">
                    <StatusBadge status={item.status} />
                    <p className="text-xs text-slate-600">{item.description}</p>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-2">
              <h2 className="text-base font-semibold text-slate-900">
                System Status
              </h2>
              {health ? (
                <dl className="grid grid-cols-2 gap-y-2 text-xs">
                  <dt className="text-slate-500">Backend</dt>
                  <dd className="font-medium text-slate-900">{health.app_name}</dd>
                  <dt className="text-slate-500">Version</dt>
                  <dd className="font-medium text-slate-900">{health.version}</dd>
                  <dt className="text-slate-500">AI Provider</dt>
                  <dd className="font-medium text-slate-900">
                    {health.ai_provider.toUpperCase()}
                  </dd>
                  <dt className="text-slate-500">Provider Key</dt>
                  <dd className="font-medium text-slate-900">
                    {health.ai_configured ? "Configured" : "Not configured yet"}
                  </dd>
                </dl>
              ) : (
                <p className="text-xs text-slate-600">
                  {healthError
                    ? `Backend unreachable: ${healthError}`
                    : "Connecting to FastAPI backend..."}
                </p>
              )}
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}
