import StatusBadge from "@/components/common/StatusBadge";

export default function StatusSection({ title, status, description, children }) {
  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-base font-semibold text-white">{title}</h3>
          {description && (
            <p className="text-sm text-slate-400">{description}</p>
          )}
        </div>
        <StatusBadge status={status} dark />
      </div>
      {children}
    </section>
  );
}
