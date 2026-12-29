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
  PARTIALLY_AVAILABLE: {
    label: "PARTIAL",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  NEEDS_CLARIFICATION: {
    label: "NEEDS CLARIFICATION",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  RESOLVED: {
    label: "RESOLVED",
    classes: "bg-teal-950/80 text-teal-300 border-teal-800",
    dot: "bg-teal-400",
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
    label: "HIGH",
    classes: "bg-rose-950/80 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  MEDIUM: {
    label: "MEDIUM",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  LOW: {
    label: "LOW",
    classes: "bg-slate-800 text-slate-300 border-slate-700",
    dot: "bg-slate-400",
  },
  READY_TO_QUOTE: {
    label: "READY TO QUOTE",
    classes: "bg-teal-950/80 text-teal-300 border-teal-800",
    dot: "bg-teal-400",
  },
  NOT_READY_TO_QUOTE: {
    label: "NOT READY TO QUOTE",
    classes: "bg-rose-950/80 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  NOT_READY: {
    label: "NOT READY TO QUOTE",
    classes: "bg-rose-950/80 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  NEEDS_HUMAN_REVIEW: {
    label: "NEEDS HUMAN REVIEW",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  PENDING_CONFIRMATION: {
    label: "PENDING CONFIRMATION",
    classes: "bg-amber-950/70 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  COMPLETED: {
    label: "COMPLETED",
    classes: "bg-teal-950/80 text-teal-300 border-teal-800",
    dot: "bg-teal-400",
  },
  NEWLY_CONFIRMED: {
    label: "NEWLY CONFIRMED",
    classes: "bg-teal-950/80 text-teal-300 border-teal-800",
    dot: "bg-teal-400",
  },
  NEWLY_ADDED: {
    label: "NEWLY ADDED",
    classes: "bg-sky-950/80 text-sky-300 border-sky-800",
    dot: "bg-sky-400",
  },
  UPDATED: {
    label: "UPDATED",
    classes: "bg-slate-800 text-slate-200 border-slate-700",
    dot: "bg-slate-400",
  },
  STILL_UNCLEAR: {
    label: "STILL UNCLEAR",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
  },
  CONFLICTED: {
    label: "CONFLICTED",
    classes: "bg-rose-950/80 text-rose-300 border-rose-800",
    dot: "bg-rose-400",
  },
  UNCHANGED: {
    label: "UNCHANGED",
    classes: "bg-slate-800 text-slate-400 border-slate-700",
    dot: "bg-slate-500",
  },
  APPROVED: {
    label: "APPROVED",
    classes: "bg-teal-950/80 text-teal-300 border-teal-800",
    dot: "bg-teal-400",
  },
  PENDING: {
    label: "PENDING REVIEW",
    classes: "bg-amber-950/80 text-amber-300 border-amber-800",
    dot: "bg-amber-400",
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
      className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${config.classes}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
}
