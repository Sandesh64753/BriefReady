export default function Header({ health, healthError }) {
  const isOnline = health?.status === "ok";

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              BriefReady
            </h1>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
              MVP
            </span>
          </div>
          <p className="text-sm text-slate-600">
            Evidence-backed project brief review and requirement analysis
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-medium ${
              isOnline
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-slate-200 bg-slate-50 text-slate-600"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isOnline ? "bg-emerald-500" : "bg-slate-400"
              }`}
            />
            {isOnline
              ? `API Connected (${health.ai_provider.toUpperCase()})`
              : healthError
                ? "API Offline"
                : "Checking API..."}
          </span>
        </div>
      </div>
    </header>
  );
}
