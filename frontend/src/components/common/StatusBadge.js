const STATUS_STYLES = {
  CONFIRMED: {
    label: "CONFIRMED",
    classes: "bg-teal-50 text-teal-800 border-teal-200",
    dot: "bg-teal-600",
  },
  UNCLEAR: {
    label: "UNCLEAR",
    classes: "bg-amber-50 text-amber-800 border-amber-200",
    dot: "bg-amber-500",
  },
  MISSING: {
    label: "MISSING",
    classes: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-600",
  },
  NOT_READY: {
    label: "NOT READY TO QUOTE",
    classes: "bg-rose-50 text-rose-800 border-rose-200",
    dot: "bg-rose-600",
  },
  PREVIEW: {
    label: "INTERFACE PREVIEW",
    classes: "bg-slate-100 text-slate-700 border-slate-200",
    dot: "bg-slate-500",
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.UNCLEAR;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
