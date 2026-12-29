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

export default function AnalyzePage() {
  const [analysis, setAnalysis] = useState(null);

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
          onResult={(data) => setAnalysis(data)}
          onClearResult={() => setAnalysis(null)}
        />

        {!analysis ? (
          <EmptyState
            dark
            icon={FileSearch}
            title="No analysis run yet"
            description="Submit a client message above to extract requirements, verify supporting quotes in Python, detect negations or contradictions, and identify missing information."
          />
        ) : (
          <div className="space-y-6 border-t border-slate-800 pt-8">
            <AnalysisHeader
              project={analysis.project}
              summary={analysis.summary}
              metadata={analysis.metadata}
            />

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
                        <p className="text-sm font-medium text-slate-100">
                          {item.description}
                        </p>
                        <StatusBadge status={item.priority} />
                      </div>
                      <p className="text-xs text-slate-400">{item.reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </StatusSection>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
