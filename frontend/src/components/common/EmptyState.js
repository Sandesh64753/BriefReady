import Button from "@/components/common/Button";

export default function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  actionHref,
  dark = false,
}) {
  return (
    <div
      className={`rounded-lg border border-dashed px-6 py-10 text-center ${
        dark
          ? "border-slate-700 bg-slate-900/60"
          : "border-slate-300 bg-white"
      }`}
    >
      {Icon && (
        <div
          className={`mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-md border ${
            dark
              ? "border-slate-700 bg-slate-800 text-slate-300"
              : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
      )}
      <h3
        className={`text-base font-semibold ${
          dark ? "text-slate-100" : "text-slate-900"
        }`}
      >
        {title}
      </h3>
      <p
        className={`mx-auto mt-1.5 max-w-lg text-base ${
          dark ? "text-slate-400" : "text-slate-600"
        }`}
      >
        {description}
      </p>
      {actionLabel && actionHref && (
        <div className="mt-4">
          <Button href={actionHref} variant="primary" size="sm">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
