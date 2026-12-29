import StatusBadge from "@/components/common/StatusBadge";

export default function AnalysisHeader({ title, summary, readyToQuote }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">{title}</h2>
          <StatusBadge status="PREVIEW" />
        </div>
        <StatusBadge status={readyToQuote?.status || "NOT_READY"} />
      </div>
      <p className="text-sm text-slate-600">{summary}</p>
      {readyToQuote?.reason && (
        <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
          <span className="font-semibold">Ready-to-Quote Check:</span>{" "}
          {readyToQuote.reason}
        </p>
      )}
    </div>
  );
}
