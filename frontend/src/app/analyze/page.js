"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FileSearch, History, Plus } from "lucide-react";
import AnalysisHeader from "@/components/analysis/AnalysisHeader";
import RequestForm from "@/components/analysis/RequestForm";
import RequirementList from "@/components/analysis/RequirementList";
import StatusSection from "@/components/analysis/StatusSection";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import AppLayout from "@/components/layout/AppLayout";
import ApprovalPanel from "@/components/workflow/ApprovalPanel";
import BriefDocumentPanel from "@/components/workflow/BriefDocumentPanel";
import ClientReplyPanel from "@/components/workflow/ClientReplyPanel";
import ConversationTimeline from "@/components/workflow/ConversationTimeline";
import DeliverablesPanel from "@/components/workflow/DeliverablesPanel";
import QuestionsPanel from "@/components/workflow/QuestionsPanel";
import ReadinessPanel from "@/components/workflow/ReadinessPanel";
import { useConversations } from "@/hooks/useConversations";
import {
  approveBrief,
  checkReadiness,
  generateBrief,
  generateDeliverables,
  generateQuestions,
  sendConversationMessage,
} from "@/services/api";

const TABS = [
  { id: "overview", label: "Requirements" },
  { id: "questions", label: "Questions" },
  { id: "deliverables", label: "Deliverables" },
  { id: "brief", label: "Project Brief" },
  { id: "reply", label: "Client Reply & Changes" },
  { id: "timeline", label: "Messages & Timeline" },
  { id: "approval", label: "Approval" },
];

function AnalyzeWorkspaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    activeConversation,
    hydrated,
    createConversation,
    openConversation,
    updateConversation,
  } = useConversations();

  const [activeTab, setActiveTab] = useState("overview");
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [isApproving, setIsApproving] = useState(false);
  const [approvalError, setApprovalError] = useState("");

  useEffect(() => {
    if (!hydrated) return;
    const convParam = searchParams.get("conversationId");
    const isNew = searchParams.get("new") === "1";
    if (isNew) {
      openConversation(null);
    } else if (convParam) {
      openConversation(convParam);
    }
  }, [hydrated, searchParams, openConversation]);

  const ctx = activeConversation?.projectContext || null;
  const analysis = ctx?.analysis || null;
  const questions = ctx?.questions || [];
  const deliverables = ctx?.deliverables || [];
  const brief = ctx?.brief || null;
  const readiness = ctx?.readiness || null;
  const changes = ctx?.changes || [];
  const approval = ctx?.humanReview || null;

  async function hydrateAndSaveConversation(newAnalysis, rawText) {
    let qList = [];
    let dList = [];
    let generatedBrief = null;
    let readinessRes = null;

    try {
      const [qRes, dRes] = await Promise.all([
        generateQuestions(newAnalysis),
        generateDeliverables(newAnalysis),
      ]);
      qList = qRes.questions || [];
      dList = dRes.deliverables || [];

      const [bRes, rRes] = await Promise.all([
        generateBrief(newAnalysis, dList),
        checkReadiness(newAnalysis, dList, qList),
      ]);
      generatedBrief = bRes.brief;
      readinessRes = rRes;
    } catch {
      // Partial workflow hydration failures can be retried per-tab
    }

    const created = createConversation({
      projectTitle: newAnalysis?.project?.project_type || "Untitled Project",
      originalRequirements: rawText,
      analysis: newAnalysis,
      questions: qList,
      deliverables: dList,
      brief: generatedBrief,
      readiness: readinessRes,
    });
    if (created) {
      setActiveTab("overview");
      router.replace(`/analyze?conversationId=${encodeURIComponent(created.id)}`);
    }
  }

  function handleStartNew() {
    openConversation(null);
    setReplyError("");
    setApprovalError("");
    setActiveTab("overview");
    router.replace("/analyze?new=1");
  }

  async function recalculateAndPersist(nextCtxPatch) {
    if (!activeConversation) return;
    const mergedAnalysis = nextCtxPatch.analysis ?? analysis;
    const mergedDeliverables = nextCtxPatch.deliverables ?? deliverables;
    const mergedQuestions = nextCtxPatch.questions ?? questions;

    let nextReadiness = readiness;
    try {
      nextReadiness = await checkReadiness(
        mergedAnalysis,
        mergedDeliverables,
        mergedQuestions
      );
    } catch {
      // Keep previous readiness if recalculation fails
    }

    updateConversation(activeConversation.id, (curr) => ({
      ...curr,
      projectContext: {
        ...curr.projectContext,
        ...nextCtxPatch,
        readiness: nextReadiness,
      },
    }));
  }

  async function handleQuestionsChange(nextQuestions) {
    await recalculateAndPersist({ questions: nextQuestions });
  }

  async function handleDeliverablesChange(nextDeliverables) {
    await recalculateAndPersist({ deliverables: nextDeliverables });
  }

  function handleBriefChange(nextBrief) {
    if (!activeConversation) return;
    updateConversation(activeConversation.id, (curr) => ({
      ...curr,
      projectContext: {
        ...curr.projectContext,
        brief: nextBrief,
      },
    }));
  }

  async function handleRegenerateQuestions() {
    if (!analysis || !activeConversation) return;
    setIsRegenerating(true);
    try {
      const res = await generateQuestions(analysis, questions);
      await recalculateAndPersist({ questions: res.questions || [] });
    } finally {
      setIsRegenerating(false);
    }
  }

  async function handleRegenerateBrief() {
    if (!analysis || !activeConversation) return;
    setIsRegenerating(true);
    try {
      const res = await generateBrief(analysis, deliverables, brief);
      handleBriefChange(res.brief);
    } finally {
      setIsRegenerating(false);
    }
  }

  async function handleClientReply(replyText) {
    if (!analysis || !activeConversation) return false;
    setIsReplying(true);
    setReplyError("");
    try {
      const res = await sendConversationMessage({
        conversation_id: activeConversation.id,
        project_title: activeConversation.projectTitle,
        original_requirements: ctx.originalRequirements,
        previous_messages: activeConversation.messages || [],
        previous_analysis: analysis,
        questions,
        deliverables,
        brief,
        readiness,
        human_review: approval,
        new_message: replyText,
      });

      const now = new Date().toISOString();
      const nextVersion = (activeConversation.analysisVersions?.length || 1) + 1;

      updateConversation(activeConversation.id, (curr) => ({
        ...curr,
        messages: [
          ...curr.messages,
          {
            id: `msg_${Date.now()}_u`,
            conversation_id: curr.id,
            role: "user",
            content: replyText,
            timestamp: now,
            message_type: "CLIENT_REPLY",
            analysis_version: nextVersion,
          },
          {
            id: `msg_${Date.now()}_a`,
            conversation_id: curr.id,
            role: "assistant",
            content: res.assistant_summary,
            timestamp: now,
            message_type: "AI_ANALYSIS",
            analysis_version: nextVersion,
          },
        ],
        timeline: [
          ...(curr.timeline || []),
          {
            id: `tl_${Date.now()}`,
            label: res.timeline_event,
            timestamp: now,
          },
        ],
        projectContext: {
          ...curr.projectContext,
          analysis: res.updated_analysis,
          requirements: res.updated_analysis.requirements,
          excludedRequirements: res.updated_analysis.excluded_requirements,
          missingInformation: res.updated_analysis.missing_information,
          questions: res.questions || [],
          deliverables: res.deliverables || [],
          brief: res.brief,
          readiness: res.readiness,
          changes: res.changes || [],
        },
        analysisVersions: [
          ...(curr.analysisVersions || []),
          {
            version: nextVersion,
            timestamp: now,
            summary: res.updated_analysis.summary,
          },
        ],
      }));

      return true;
    } catch (err) {
      setReplyError(err.message || "Failed to analyse client reply.");
      return false;
    } finally {
      setIsReplying(false);
    }
  }

  async function handleApprove({ reviewerLabel, notes }) {
    if (!brief || !readiness || !analysis || !activeConversation) return;
    setIsApproving(true);
    setApprovalError("");
    try {
      const res = await approveBrief({
        brief,
        readiness,
        requirements: analysis.requirements,
        missingInformation: analysis.missing_information,
        reviewerLabel,
        notes,
      });
      const now = new Date().toISOString();
      updateConversation(activeConversation.id, (curr) => ({
        ...curr,
        status: "completed",
        timeline: [
          ...(curr.timeline || []),
          {
            id: `tl_${Date.now()}_app`,
            label: `Human review & brief approval recorded (${res.approval.reviewed_by})`,
            timestamp: now,
          },
        ],
        projectContext: {
          ...curr.projectContext,
          humanReview: res.approval,
        },
      }));
    } catch (err) {
      setApprovalError(err.message || "Failed to record brief approval.");
    } finally {
      setIsApproving(false);
    }
  }

  const confirmedItems =
    analysis?.requirements?.filter((r) => r.status === "confirmed") || [];
  const unclearItems =
    analysis?.requirements?.filter((r) => r.status === "unclear") || [];
  const excludedItems = analysis?.excluded_requirements || [];
  const missingItems = analysis?.missing_information || [];

  return (
    <div className="space-y-8">
      {activeConversation ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-slate-900 px-5 py-4">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
              Active Persistent Conversation
            </p>
            <h2 className="text-lg font-bold text-white">
              {activeConversation.projectTitle}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button href="/history" variant="secondaryDark" size="sm">
              <History className="h-4 w-4" />
              Chat History
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleStartNew}>
              <Plus className="h-4 w-4" />
              New Conversation
            </Button>
          </div>
        </div>
      ) : (
        <RequestForm
          onResult={hydrateAndSaveConversation}
          onClearResult={() => {}}
        />
      )}

      {!analysis ? (
        <EmptyState
          dark
          icon={FileSearch}
          title="No active project conversation"
          description="Submit a client message above to start a new persistent project conversation, or reopen a saved one from Chat History."
          actionLabel="Open Chat History"
          actionHref="/history"
        />
      ) : (
        <div className="space-y-6">
          <AnalysisHeader
            project={analysis.project}
            summary={analysis.summary}
            metadata={analysis.metadata}
          />

          <ReadinessPanel readiness={readiness} />

          <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? "bg-teal-600 text-white"
                    : "bg-slate-900 text-slate-300 border border-slate-800 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-5 lg:grid-cols-2">
                <StatusSection
                  title="Confirmed Requirements"
                  status="CONFIRMED"
                  description="Explicitly supported by verified quotes with no unresolved negation or ambiguity."
                >
                  <RequirementList
                    items={confirmedItems}
                    emptyText="No requirements met strict Confirmed verification criteria."
                  />
                </StatusSection>

                <StatusSection
                  title="Unclear Requirements"
                  status="UNCLEAR"
                  description="Ambiguous wording, partial/unverified evidence, or contradictions requiring clarification."
                >
                  <RequirementList
                    items={unclearItems}
                    emptyText="No unclear requirements flagged."
                  />
                </StatusSection>
              </div>

              {excludedItems.length > 0 && (
                <StatusSection
                  title="Explicitly Excluded / Negated Scope"
                  status="EXCLUDED"
                  description="Features the client explicitly stated they do not want."
                >
                  <RequirementList items={excludedItems} />
                </StatusSection>
              )}

              <StatusSection
                title="Missing Information"
                status="MISSING"
                description="Essential project details not provided, detected deterministically by Python rules."
              >
                {missingItems.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No missing checklist items detected for this project category.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-800">
                    {missingItems.map((item) => (
                      <li
                        key={item.field_name}
                        className="py-3.5 first:pt-0 last:pb-0 space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-base font-medium text-slate-100">
                            {item.description}
                          </p>
                          <div className="flex items-center gap-2">
                            <StatusBadge status={item.priority} />
                            <StatusBadge status={item.status} />
                          </div>
                        </div>
                        <p className="text-sm text-slate-400">{item.reason}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </StatusSection>
            </div>
          )}

          {activeTab === "questions" && (
            <QuestionsPanel
              questions={questions}
              onChange={handleQuestionsChange}
              onRegenerate={handleRegenerateQuestions}
              isRegenerating={isRegenerating}
            />
          )}

          {activeTab === "deliverables" && (
            <DeliverablesPanel
              deliverables={deliverables}
              onChange={handleDeliverablesChange}
            />
          )}

          {activeTab === "brief" && (
            <BriefDocumentPanel
              brief={brief}
              approval={approval}
              onChange={handleBriefChange}
              onRegenerate={handleRegenerateBrief}
              isRegenerating={isRegenerating}
            />
          )}

          {activeTab === "reply" && (
            <ClientReplyPanel
              onSubmitReply={handleClientReply}
              changes={changes}
              isSubmitting={isReplying}
              error={replyError}
            />
          )}

          {activeTab === "timeline" && (
            <ConversationTimeline
              messages={activeConversation?.messages || []}
              timeline={activeConversation?.timeline || []}
            />
          )}

          {activeTab === "approval" && (
            <ApprovalPanel
              readiness={readiness}
              approval={approval}
              onApprove={handleApprove}
              isApproving={isApproving}
              error={approvalError}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default function AnalyzePage() {
  return (
    <AppLayout title="Project Workspace">
      <Suspense fallback={<p className="text-sm text-slate-400">Loading workspace...</p>}>
        <AnalyzeWorkspaceContent />
      </Suspense>
    </AppLayout>
  );
}
