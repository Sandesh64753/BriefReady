export default function AnalysisHeader({ project, summary, metadata }) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
            {project?.business_domain || "Project Overview"}
          </p>
          <h2 className="text-xl font-semibold text-white">
            {project?.project_type || "Extracted Project Brief"}
          </h2>
          {project?.summary && (
            <p className="text-base text-slate-300">{project.summary}</p>
          )}
        </div>

        {metadata && (
          <div className="rounded border border-slate-800 bg-slate-950 px-3 py-2 text-right text-xs text-slate-400">
            <p className="font-mono text-slate-200">
              {metadata.provider.toUpperCase()} &middot; {metadata.model}
            </p>
            <p>{metadata.processing_time_ms} ms</p>
          </div>
        )}
      </div>

      {summary && (
        <dl className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-4 sm:grid-cols-5">
          <div className="rounded border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
            <dt className="text-xs text-slate-400">Confirmed</dt>
            <dd className="text-xl font-semibold text-teal-400">
              {summary.confirmed_count}
            </dd>
          </div>
          <div className="rounded border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
            <dt className="text-xs text-slate-400">Unclear</dt>
            <dd className="text-xl font-semibold text-amber-400">
              {summary.unclear_count}
            </dd>
          </div>
          <div className="rounded border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
            <dt className="text-xs text-slate-400">Missing</dt>
            <dd className="text-xl font-semibold text-rose-400">
              {summary.missing_count}
            </dd>
          </div>
          <div className="rounded border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
            <dt className="text-xs text-slate-400">Excluded</dt>
            <dd className="text-xl font-semibold text-slate-300">
              {summary.excluded_count}
            </dd>
          </div>
          <div className="rounded border border-slate-800 bg-slate-950/70 px-3.5 py-2.5">
            <dt className="text-xs text-slate-400">Needs Review</dt>
            <dd className="text-xl font-semibold text-amber-300">
              {summary.requires_review_count}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
}
