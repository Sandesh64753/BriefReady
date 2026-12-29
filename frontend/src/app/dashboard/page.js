"use client";

import Link from "next/link";
import { ArrowRight, FileSearch, FolderOpen } from "lucide-react";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import AppLayout from "@/components/layout/AppLayout";
import { useConversations } from "@/hooks/useConversations";
import { CLASSIFICATION_META, WORKFLOW_STEPS } from "@/utils/constants";
import { formatRelativeDate } from "@/utils/helpers";

export default function DashboardPage() {
  const { conversations, hydrated, openConversation } = useConversations();
  const recentActive = hydrated
    ? conversations.filter((c) => c.status !== "archived").slice(0, 3)
    : [];

  return (
    <AppLayout title="Overview">
      <div className="space-y-8">
        <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <h2 className="text-2xl font-bold tracking-tight text-white">
                Welcome to BriefReady
              </h2>
              <p className="max-w-2xl text-base text-slate-300">
                Transform vague client messages into structured, editable,
                evidence-backed project briefs before development or quotation
                begins.
              </p>
            </div>
            <Button
              href="/analyze?new=1"
              variant="primary"
              className="shrink-0 text-base px-5 py-2.5"
            >
              <FileSearch className="h-4 w-4" />
              New Analysis
            </Button>
          </div>

          <div className="grid gap-5 border-t border-slate-800 pt-5 sm:grid-cols-3">
            {Object.values(CLASSIFICATION_META).map((item) => (
              <div key={item.label} className="space-y-1.5">
                <StatusBadge status={item.label} dark />
                <p className="text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">
              Recent Project Conversations
            </h3>
            <Button href="/history" variant="ghostDark" size="sm">
              View Chat History
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          {!hydrated || recentActive.length === 0 ? (
            <EmptyState
              dark
              icon={FolderOpen}
              title="No saved project conversations yet"
              description="Conversations are saved locally in your browser's localStorage so you can return days later and continue with full AI context."
              actionLabel="Analyse a Client Request"
              actionHref="/analyze?new=1"
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-3">
              {recentActive.map((conv) => (
                <li
                  key={conv.id}
                  className="rounded-lg border border-slate-800 bg-slate-900 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge status={conv.status.toUpperCase()} />
                      {conv.projectContext?.readiness?.status && (
                        <StatusBadge status={conv.projectContext.readiness.status} />
                      )}
                    </div>
                    <h4 className="text-base font-semibold text-white">
                      {conv.projectTitle}
                    </h4>
                    <p className="text-xs text-slate-400">
                      Updated: {formatRelativeDate(conv.updatedAt)} &middot;{" "}
                      {conv.messages?.length || 0} messages
                    </p>
                  </div>
                  <Link
                    href={`/analyze?conversationId=${encodeURIComponent(conv.id)}`}
                    onClick={() => openConversation(conv.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-400 hover:text-teal-300"
                  >
                    Continue conversation
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">
              How the Workflow Operates
            </h3>
            <Button href="/how-it-works" variant="ghostDark" size="sm">
              Full details
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.step}
                className="rounded-lg border border-slate-800 bg-slate-900 p-5 space-y-1.5"
              >
                <span className="font-mono text-[11px] font-semibold text-teal-400">
                  STEP {step.step}
                </span>
                <h4 className="text-base font-semibold text-white">
                  {step.title}
                </h4>
                <p className="text-sm leading-relaxed text-slate-300">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AppLayout>
  );
}
