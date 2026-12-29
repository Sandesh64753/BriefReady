import { AlertTriangle } from "lucide-react";
import EvidenceItem from "@/components/analysis/EvidenceItem";
import StatusBadge from "@/components/common/StatusBadge";

export default function RequirementList({ items, emptyText = "No items in this category." }) {
  if (!items || items.length === 0) {
    return <p className="text-xs text-slate-400">{emptyText}</p>;
  }

  return (
    <ul className="divide-y divide-slate-800">
      {items.map((item) => (
        <li key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-slate-100">
              <span className="mr-2 font-mono text-xs text-slate-500">
                {item.id}
              </span>
              {item.description}
            </p>
            <div className="flex items-center gap-2">
              {item.needs_review && <StatusBadge status="REQUIRES_REVIEW" />}
              <span className="shrink-0 rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                {item.category}
              </span>
            </div>
          </div>

          <EvidenceItem
            quote={item.evidence}
            evidenceStatus={item.evidence_status}
            evidenceDetails={item.evidence_details}
          />

          {(item.clarification_reason || item.review_reason) && (
            <div className="mt-1.5 flex items-start gap-2 rounded border border-amber-800/60 bg-amber-950/30 px-3 py-2 text-xs text-amber-200">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>{item.clarification_reason || item.review_reason}</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
