import StatusBadge from "@/components/common/StatusBadge";

export default function EvidenceItem({ quote, negated }) {
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-600">
      <span className="font-medium text-slate-500">Evidence:</span>
      <q className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-800">
        {quote}
      </q>
      {negated && <StatusBadge status="CONFIRMED" />}
    </div>
  );
}
