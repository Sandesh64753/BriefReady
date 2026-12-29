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
  EXCLUDED: {
    label: "EXCLUDED",
    classes: "bg-slate-800 text-slate-300 border-slate-700",
    dot: "bg-slate-400",
  },
  VERIFIED: {
    label: "EVIDENCE VERIFIED",
    classes: "bg-teal-950/60 text-teal-300 border-teal-800",
    dot: "bg-teal-400",
  },
  PARTIALLY_VERIFIED: {
    label: "PARTIAL EVIDENCE",
    classes: "bg-amber-950/60 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  NOT_FOUND: {
    label: "EVIDENCE NOT FOUND",
    classes: "bg-rose-950/60 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  REQUIRES_REVIEW: {
    label: "NEEDS REVIEW",
    classes: "bg-amber-950/60 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  HIGH: {
    label: "HIGH PRIORITY",
    classes: "bg-rose-950/80 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  MEDIUM: {
    label: "MEDIUM PRIORITY",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  LOW: {
    label: "LOW PRIORITY",
    classes: "bg-slate-800 text-slate-300 border-slate-700",
    dot: "bg-slate-400",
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
  const key = (status || "UNCLEAR").toUpperCase();
  const config = STATUS_STYLES[key] || STATUS_STYLES.UNCLEAR;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
