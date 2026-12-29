import StatusBadge from "@/components/common/StatusBadge";

export default function StatusSection({ title, status, description, children }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
          {description && (
            <p className="text-xs text-slate-500">{description}</p>
          )}
        </div>
        <StatusBadge status={status} />
      </div>
      {children}
    </section>
  );
}
