import BriefSection from "@/components/brief/BriefSection";
import StatusBadge from "@/components/common/StatusBadge";
import { PREVIEW_ANALYSIS_DATA } from "@/utils/constants";

export default function BriefEditor() {
  const data = PREVIEW_ANALYSIS_DATA;

  return (
    <article className="rounded-lg border border-slate-200 bg-white px-6 py-6 sm:px-10 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Project Brief Document (Phase 1 Structural Preview)
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900">
            {data.projectTitle}
          </h2>
        </div>
        <StatusBadge status="PREVIEW" />
      </div>

      <BriefSection title="Project Overview">
        <p>{data.projectSummary}</p>
      </BriefSection>

      <BriefSection
        title="Confirmed Scope"
        badge={<StatusBadge status="CONFIRMED" />}
      >
        <ul className="list-disc space-y-1.5 pl-5">
          {data.confirmed.map((item) => (
            <li key={item.id}>
              {item.statement}{" "}
              <span className="text-xs text-slate-500">
                (Evidence: &ldquo;{item.evidence}&rdquo;)
              </span>
            </li>
          ))}
        </ul>
      </BriefSection>

      <BriefSection
        title="Unclear Items"
        badge={<StatusBadge status="UNCLEAR" />}
      >
        <ul className="list-disc space-y-1.5 pl-5">
          {data.unclear.map((item) => (
            <li key={item.id}>{item.statement}</li>
          ))}
        </ul>
      </BriefSection>

      <BriefSection
        title="Missing Information"
        badge={<StatusBadge status="MISSING" />}
      >
        <ul className="list-disc space-y-1.5 pl-5">
          {data.missing.map((item) => (
            <li key={item.id}>{item.statement}</li>
          ))}
        </ul>
      </BriefSection>

      <BriefSection title="Deliverables">
        <ul className="list-disc space-y-1.5 pl-5">
          {data.deliverables.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </BriefSection>

      <BriefSection title="Acceptance Criteria">
        <p className="text-slate-600">
          Editable acceptance criteria will be generated once confirmed
          requirements and client clarifications are approved in Phase 3.
        </p>
      </BriefSection>

      <BriefSection
        title="Open Decisions"
        badge={<StatusBadge status="NOT_READY" />}
      >
        <ol className="list-decimal space-y-1.5 pl-5">
          {data.clarificationQuestions.map((q) => (
            <li key={q.question}>
              <span className="font-medium text-slate-900">[{q.priority}]</span>{" "}
              {q.question}
            </li>
          ))}
        </ol>
      </BriefSection>
    </article>
  );
}
