"use client";

import { useState } from "react";
import { FileSearch } from "lucide-react";
import AnalysisHeader from "@/components/analysis/AnalysisHeader";
import RequestForm from "@/components/analysis/RequestForm";
import RequirementList from "@/components/analysis/RequirementList";
import StatusSection from "@/components/analysis/StatusSection";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import AppLayout from "@/components/layout/AppLayout";
import ApprovalPanel from "@/components/workflow/ApprovalPanel";
import BriefDocumentPanel from "@/components/workflow/BriefDocumentPanel";
import ClientReplyPanel from "@/components/workflow/ClientReplyPanel";
import DeliverablesPanel from "@/components/workflow/DeliverablesPanel";
import QuestionsPanel from "@/components/workflow/QuestionsPanel";
import ReadinessPanel from "@/components/workflow/ReadinessPanel";
import {
  analyzeClientReply,
  approveBrief,
  checkReadiness,
  generateBrief,
  generateDeliverables,
  generateQuestions,
} from "@/services/api";

const TABS = [
  { id: "overview", label: "Requirements" },
  { id: "questions", label: "Questions" },
  { id: "deliverables", label: "Deliverables" },
  { id: "brief", label: "Project Brief" },
  { id: "reply", label: "Client Reply & Changes" },
  { id: "approval", label: "Approval" },
];

export default function AnalyzePage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [originalMessage, setOriginalMessage] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [deliverables, setDeliverables] = useState([]);
  const [brief, setBrief] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [changes, setChanges] = useState([]);
  const [approval, setApproval] = useState(null);

  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
  const [replyError, setReplyError] = useState("");
  const [isApproving, setIsApproving] = useState(false);
  const [approvalError, setApprovalError] = useState("");

  async function hydratePhase3Workflow(newAnalysis, rawText) {
    setOriginalMessage(rawText);
    setAnalysis(newAnalysis);
    setChanges([]);
    setApproval(null);

    try {
      const [qRes, dRes] = await Promise.all([
        generateQuestions(newAnalysis),
        generateDeliverables(newAnalysis),
      ]);
      setQuestions(qRes.questions || []);
      setDeliverables(dRes.deliverables || []);

      const [bRes, rRes] = await Promise.all([
        generateBrief(newAnalysis, dRes.deliverables || []),
        checkReadiness(newAnalysis, dRes.deliverables || [], qRes.questions || []),
      ]);
      setBrief(bRes.brief);
      setReadiness(rRes);
    } catch {
      // Partial workflow hydration failures can be retried per-tab
    }
  }

  function handleClear() {
    setOriginalMessage("");
    setAnalysis(null);
    setQuestions([]);
    setDeliverables([]);
    setBrief(null);
    setReadiness(null);
    setChanges([]);
    setApproval(null);
    setReplyError("");
    setApprovalError("");
  }

  async function recalculateReadiness(nextAnalysis, nextDeliverables, nextQuestions) {
    if (!nextAnalysis) return;
    try {
      const rRes = await checkReadiness(nextAnalysis, nextDeliverables, nextQuestions);
      setReadiness(rRes);
    } catch {
      // Ignore transient readiness errors
    }
  }

  async function handleQuestionsChange(nextQuestions) {
    setQuestions(nextQuestions);
    await recalculateReadiness(analysis, deliverables, nextQuestions);
  }

  async function handleDeliverablesChange(nextDeliverables) {
    setDeliverables(nextDeliverables);
    await recalculateReadiness(analysis, nextDeliverables, questions);
  }

  async function handleRegenerateQuestions() {
    if (!analysis) return;
    setIsRegenerating(true);
    try {
      const res = await generateQuestions(analysis, questions);
      setQuestions(res.questions || []);
      await recalculateReadiness(analysis, deliverables, res.questions || []);
    } finally {
      setIsRegenerating(false);
    }
  }

  async function handleRegenerateBrief() {
    if (!analysis) return;
    setIsRegenerating(true);
    try {
      const res = await generateBrief(analysis, deliverables, brief);
      setBrief(res.brief);
    } finally {
      setIsRegenerating(false);
    }
  }

  async function handleClientReply(replyText) {
    if (!analysis) return false;
    setIsReplying(true);
    setReplyError("");
    try {
      const res = await analyzeClientReply({
        originalMessage,
        previousAnalysis: analysis,
        clientReply: replyText,
        existingQuestions: questions,
        existingDeliverables: deliverables,
        existingBrief: brief,
      });
      setAnalysis(res.updated_analysis);
      setChanges(res.changes || []);
      setQuestions(res.questions || []);
      setDeliverables(res.deliverables || []);
      setBrief(res.brief);
      setReadiness(res.readiness);
      setApproval(null);
      return true;
    } catch (err) {
      setReplyError(err.message || "Failed to analyse client reply.");
      return false;
    } finally {
      setIsReplying(false);
    }
  }

  async function handleApprove({ reviewerLabel, notes }) {
    if (!brief || !readiness || !analysis) return;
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
      setApproval(res.approval);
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
    <AppLayout title="New Analysis">
      <div className="space-y-8">
        <RequestForm
          onResult={hydratePhase3Workflow}
          onClearResult={handleClear}
        />

        {!analysis ? (
          <EmptyState
            dark
            icon={FileSearch}
            title="No analysis run yet"
            description="Submit a client message above to extract requirements, verify supporting quotes, generate clarification questions, deliverables, a structured brief, and Ready-to-Quote status."
          />
        ) : (
          <div className="space-y-6 border-t border-slate-800 pt-8">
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
                    <p className="text-xs text-slate-400">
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
                onChange={setBrief}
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
    </AppLayout>
  );
}
