const STATUS_STYLES = {
  CONFIRMED: {
    label: "CONFIRMED",
    classes: "bg-teal-950/80 text-teal-300 border-teal-800",
    dot: "bg-teal-400",
  },
  UNCLEAR: {
    label: "UNCLEAR",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  MISSING: {
    label: "MISSING",
    classes: "bg-rose-950/80 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  NOT_READY: {
    label: "NOT READY TO QUOTE",
    classes: "bg-rose-950/80 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  PREVIEW: {
    label: "INTERFACE PREVIEW",
    classes: "bg-slate-800 text-slate-300 border-slate-700",
    dot: "bg-slate-400",
  },
};

export default function StatusBadge({ status }) {
  const config = STATUS_STYLES[status] || STATUS_STYLES.UNCLEAR;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
