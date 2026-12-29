import { ArrowRight, FileSearch, FolderOpen } from "lucide-react";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import StatusBadge from "@/components/common/StatusBadge";
import AppLayout from "@/components/layout/AppLayout";
import { CLASSIFICATION_META, WORKFLOW_STEPS } from "@/utils/constants";

export default function DashboardPage() {
  return (
    <AppLayout title="Overview">
      <div className="space-y-8">
        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-xl font-bold tracking-tight text-slate-900">
                Welcome to BriefReady
              </h2>
              <p className="max-w-2xl text-sm text-slate-600">
                Transform vague client messages into structured, editable,
                evidence-backed project briefs before development or quotation
                begins.
              </p>
            </div>
            <Button href="/analyze" variant="primary" className="shrink-0">
              <FileSearch className="h-4 w-4" />
              New Analysis
            </Button>
          </div>

          <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-3">
            {Object.values(CLASSIFICATION_META).map((item) => (
              <div key={item.label} className="space-y-1">
                <StatusBadge status={item.label} />
                <p className="text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Recent Session Activity
          </h3>
          <EmptyState
            icon={FolderOpen}
            title="No analyses run in this session yet"
            description="BriefReady does not store client messages in a database. Submit a client request to validate it and preview the structured brief workflow."
            actionLabel="Analyse a Client Request"
            actionHref="/analyze"
          />
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              How the Workflow Operates
            </h3>
            <Button href="/how-it-works" variant="ghost" size="sm">
              Full details
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.step}
                className="rounded-lg border border-slate-200 bg-white p-4 space-y-1.5"
              >
                <span className="font-mono text-[11px] font-semibold text-teal-700">
                  STEP {step.step}
                </span>
                <h4 className="text-sm font-semibold text-slate-900">
                  {step.title}
                </h4>
                <p className="text-xs leading-relaxed text-slate-600">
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
