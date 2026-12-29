"use client";

import AnalysisHeader from "@/components/analysis/AnalysisHeader";
import RequestForm from "@/components/analysis/RequestForm";
import RequirementList from "@/components/analysis/RequirementList";
import StatusSection from "@/components/analysis/StatusSection";
import Button from "@/components/common/Button";
import AppLayout from "@/components/layout/AppLayout";
import { PREVIEW_ANALYSIS_DATA } from "@/utils/constants";

export default function AnalyzePage() {
  const preview = PREVIEW_ANALYSIS_DATA;

  return (
    <AppLayout title="New Analysis">
      <div className="space-y-8">
        <RequestForm />

        <div className="space-y-4 border-t border-slate-200 pt-8">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Analysis Dashboard Interface (Phase 1 Preview)
            </h2>
            <p className="text-xs text-slate-600">
              Static structural preview of the Phase 2/3 requirement analysis
              dashboard. Live AI extraction and Python evidence matching are
              not enabled yet in Phase 1.
            </p>
          </div>

          <AnalysisHeader
            title={preview.projectTitle}
            summary={preview.projectSummary}
            readyToQuote={preview.readyToQuote}
          />

          <div className="grid gap-5 lg:grid-cols-2">
            <StatusSection
              title="Confirmed Requirements"
              status="CONFIRMED"
              description="Explicitly supported by exact client quotes."
            >
              <RequirementList items={preview.confirmed} />
            </StatusSection>

            <StatusSection
              title="Unclear Requirements"
              status="UNCLEAR"
              description="Mentioned by client but requiring clarification."
            >
              <RequirementList items={preview.unclear} />
            </StatusSection>
          </div>

          <StatusSection
            title="Missing Information"
            status="MISSING"
            description="Essential project details not provided in the message."
          >
            <RequirementList items={preview.missing} />
          </StatusSection>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Prioritized Clarification Questions
              </h3>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
                {preview.clarificationQuestions.map((q) => (
                  <li key={q.question}>
                    <span className="font-semibold text-slate-900">
                      [{q.priority}]
                    </span>{" "}
                    {q.question}
                  </li>
                ))}
              </ol>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
              <h3 className="text-sm font-semibold text-slate-900">
                Deliverables &amp; Human Review
              </h3>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                {preview.deliverables.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <p className="text-xs text-slate-500">
                  Human review &amp; brief approval activates in Phase 3.
                </p>
                <Button href="/briefs" variant="secondary" size="sm">
                  Open Brief Editor Preview
                </Button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
