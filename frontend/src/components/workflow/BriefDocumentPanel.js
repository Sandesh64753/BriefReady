"use client";

import { useState } from "react";
import { Check, Copy, Printer, RefreshCw } from "lucide-react";
import BriefSection from "@/components/brief/BriefSection";
import Button from "@/components/common/Button";
import StatusBadge from "@/components/common/StatusBadge";

function formatBriefAsMarkdown(brief) {
  const lines = [
    `# ${brief.title}`,
    "",
    "## Project Overview",
    brief.overview,
    "",
    "## Project Objective",
    brief.objective,
    "",
    "## Confirmed Scope",
    ...(brief.confirmed_requirements.length
      ? brief.confirmed_requirements.map((x) => `- ${x}`)
      : ["- None confirmed yet."]),
    "",
    "## Confirmed Deliverables",
    ...(brief.confirmed_deliverables.length
      ? brief.confirmed_deliverables.map((x) => `- ${x}`)
      : ["- None confirmed yet."]),
    "",
    "## Unclear Requirements",
    ...(brief.unclear_requirements.length
      ? brief.unclear_requirements.map((x) => `- ${x}`)
      : ["- None."]),
    "",
    "## Missing Information",
    ...(brief.missing_information.length
      ? brief.missing_information.map((x) => `- ${x}`)
      : ["- None."]),
    "",
    "## Technical Constraints & Exclusions",
    ...(brief.technical_constraints.length
      ? brief.technical_constraints.map((x) => `- ${x}`)
      : ["- None specified."]),
    "",
    "## Acceptance Criteria",
    ...brief.acceptance_criteria.map((x) => `- ${x}`),
    "",
    "## Open Decisions",
    ...(brief.open_decisions.length
      ? brief.open_decisions.map((x) => `- ${x}`)
      : ["- None."]),
  ];
  return lines.join("\n");
}

export default function BriefDocumentPanel({
  brief,
  approval,
  onChange,
  onRegenerate,
  isRegenerating,
}) {
  const [copied, setCopied] = useState(false);

  if (!brief) return null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(formatBriefAsMarkdown(brief));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <article className="rounded-lg border border-slate-800 bg-slate-900 px-6 py-6 sm:px-10 sm:py-8 space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-800 pb-5">
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-400">
              Editable Project Brief Document
            </span>
            <StatusBadge status={approval?.status === "approved" ? "APPROVED" : "PENDING"} />
          </div>
          <input
            type="text"
            value={brief.title}
            onChange={(e) =>
              onChange({ ...brief, title: e.target.value, manually_edited: true })
            }
            className="w-full rounded border border-transparent bg-transparent text-xl font-bold text-white hover:border-slate-700 focus:border-teal-500 focus:bg-slate-950 focus:px-2 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondaryDark"
            size="sm"
            onClick={handleCopy}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-teal-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied" : "Copy Brief"}
          </Button>
          <Button
            type="button"
            variant="secondaryDark"
            size="sm"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            Print
          </Button>
          <Button
            type="button"
            variant="secondaryDark"
            size="sm"
            onClick={onRegenerate}
            disabled={isRegenerating}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRegenerating ? "animate-spin" : ""}`} />
            Regenerate
          </Button>
        </div>
      </div>

      <BriefSection title="Project Overview">
        <textarea
          rows={3}
          value={brief.overview}
          onChange={(e) =>
            onChange({ ...brief, overview: e.target.value, manually_edited: true })
          }
          className="w-full rounded border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-200 focus:border-teal-500 focus:outline-none"
        />
      </BriefSection>

      <BriefSection title="Project Objective">
        <textarea
          rows={2}
          value={brief.objective}
          onChange={(e) =>
            onChange({ ...brief, objective: e.target.value, manually_edited: true })
          }
          className="w-full rounded border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-200 focus:border-teal-500 focus:outline-none"
        />
      </BriefSection>

      <BriefSection title="Confirmed Scope" badge={<StatusBadge status="CONFIRMED" />}>
        {brief.confirmed_requirements.length === 0 ? (
          <p className="text-slate-400">No confirmed requirements yet.</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-5">
            {brief.confirmed_requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </BriefSection>

      <BriefSection title="Confirmed Deliverables">
        {brief.confirmed_deliverables.length === 0 ? (
          <p className="text-slate-400">No confirmed deliverables yet.</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-5">
            {brief.confirmed_deliverables.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </BriefSection>

      <BriefSection title="Unclear Requirements" badge={<StatusBadge status="UNCLEAR" />}>
        {brief.unclear_requirements.length === 0 ? (
          <p className="text-slate-400">None.</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-5">
            {brief.unclear_requirements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </BriefSection>

      <BriefSection title="Missing Information" badge={<StatusBadge status="MISSING" />}>
        {brief.missing_information.length === 0 ? (
          <p className="text-slate-400">None.</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-5">
            {brief.missing_information.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </BriefSection>

      <BriefSection title="Constraints &amp; Exclusions">
        {brief.technical_constraints.length === 0 ? (
          <p className="text-slate-400">None specified.</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-5">
            {brief.technical_constraints.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </BriefSection>

      <BriefSection title="Acceptance Criteria">
        <textarea
          rows={3}
          value={brief.acceptance_criteria.join("\n")}
          onChange={(e) =>
            onChange({
              ...brief,
              acceptance_criteria: e.target.value
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean),
              manually_edited: true,
            })
          }
          className="w-full rounded border border-slate-800 bg-slate-950/60 p-3 text-sm text-slate-200 focus:border-teal-500 focus:outline-none"
        />
      </BriefSection>

      <BriefSection title="Open Decisions">
        {brief.open_decisions.length === 0 ? (
          <p className="text-slate-400">No open decisions.</p>
        ) : (
          <ul className="list-disc space-y-1.5 pl-5">
            {brief.open_decisions.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </BriefSection>
    </article>
  );
}
