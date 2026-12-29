import EvidenceItem from "@/components/analysis/EvidenceItem";

export default function RequirementList({ items }) {
  if (!items || items.length === 0) {
    return <p className="text-xs text-slate-400">No items in this category.</p>;
  }

  return (
    <ul className="divide-y divide-slate-800">
      {items.map((item) => (
        <li key={item.id} className="py-3 first:pt-0 last:pb-0">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-slate-100">
              {item.statement}
            </p>
            <span className="shrink-0 text-[11px] font-medium text-slate-400">
              {item.category}
            </span>
          </div>
          {item.evidence && (
            <EvidenceItem quote={item.evidence} negated={item.negated} />
          )}
        </li>
      ))}
    </ul>
  );
}
