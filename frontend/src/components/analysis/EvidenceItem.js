import StatusBadge from "@/components/common/StatusBadge";

export default function EvidenceItem({ quote, negated }) {
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
      <span className="font-medium text-slate-400">Evidence:</span>
      <q className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-slate-200">
        {quote}
      </q>
      {negated && <StatusBadge status="CONFIRMED" dark />}
    </div>
  );
}
