import StatusBadge from "@/components/common/StatusBadge";

export default function AnalysisHeader({ title, summary, readyToQuote }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-white">{title}</h2>
          <StatusBadge status="PREVIEW" dark />
        </div>
        <StatusBadge status={readyToQuote?.status || "NOT_READY"} dark />
      </div>
      <p className="text-sm text-slate-300">{summary}</p>
      {readyToQuote?.reason && (
        <p className="rounded border border-rose-800 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
          <span className="font-semibold">Ready-to-Quote Check:</span>{" "}
          {readyToQuote.reason}
        </p>
      )}
    </div>
  );
}
