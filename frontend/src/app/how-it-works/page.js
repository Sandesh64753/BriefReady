import Button from "@/components/common/Button";
import AppLayout from "@/components/layout/AppLayout";
import { WORKFLOW_STEPS } from "@/utils/constants";

export default function HowItWorksPage() {
  return (
    <AppLayout title="How It Works">
      <div className="space-y-8">
        <section className="rounded-lg border border-slate-200 bg-white p-6 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Architectural Principle
          </p>
          <h2 className="text-lg font-bold text-slate-900">
            AI interprets. Python verifies. Pydantic enforces. Humans approve.
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            BriefReady never presents AI-generated assumptions as confirmed
            client requirements. Every extracted statement must be matched
            against an exact substring in the original client message, checked
            for negations, and reviewed by a human before quotation.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-slate-200 bg-white p-5 space-y-1.5"
            >
              <span className="font-mono text-xs font-semibold text-teal-700">
                STEP {item.step}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </section>

        <div>
          <Button href="/analyze" variant="primary">
            Go to New Analysis
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
