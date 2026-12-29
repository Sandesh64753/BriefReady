import StatusBadge from "@/components/common/StatusBadge";

export default function EvidenceItem({
  quote,
  evidenceStatus,
  evidenceDetails,
}) {
  return (
    <div className="mt-2 space-y-1.5 text-sm text-slate-400">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium text-slate-400">Evidence:</span>
        {quote ? (
          <q className="rounded bg-slate-800 px-2.5 py-1 font-mono text-xs text-slate-200">
            {quote}
          </q>
        ) : (
          <span className="italic text-slate-500">No quotation provided</span>
        )}
        {evidenceStatus && <StatusBadge status={evidenceStatus} />}
      </div>
      {evidenceDetails?.start_offset !== null &&
        evidenceDetails?.start_offset !== undefined && (
          <p className="text-xs text-slate-400">
            Source span: characters {evidenceDetails.start_offset}&ndash;
            {evidenceDetails.end_offset}
          </p>
        )}
    </div>
  );
}
