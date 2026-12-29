export default function BriefSection({ title, badge, children }) {
  return (
    <section className="border-b border-slate-200 py-5 last:border-b-0">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {title}
        </h3>
        {badge}
      </div>
      <div className="text-sm leading-relaxed text-slate-800">{children}</div>
    </section>
  );
}
