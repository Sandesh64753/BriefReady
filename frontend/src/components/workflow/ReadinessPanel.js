import StatusBadge from "@/components/common/StatusBadge";

export default function ReadinessPanel({ readiness }) {
  if (!readiness) return null;

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white">
            Ready-to-Quote Evaluation
          </h3>
          <p className="text-sm text-slate-300">{readiness.explanation}</p>
        </div>
        <StatusBadge status={readiness.status} />
      </div>

      {(readiness.blocking_decisions?.length > 0 ||
        readiness.non_blocking_decisions?.length > 0) && (
        <div className="grid gap-4 border-t border-slate-800 pt-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-400">
              Blocking Decisions ({readiness.blocking_decisions?.length || 0})
            </p>
            {readiness.blocking_decisions?.length > 0 ? (
              <ul className="list-disc space-y-1 pl-4 text-sm text-slate-300">
                {readiness.blocking_decisions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No blocking decisions.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Non-Blocking Decisions (
              {readiness.non_blocking_decisions?.length || 0})
            </p>
            {readiness.non_blocking_decisions?.length > 0 ? (
              <ul className="list-disc space-y-1 pl-4 text-sm text-slate-400">
                {readiness.non_blocking_decisions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">None.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
