export default function Textarea({
  id,
  label,
  hint,
  error,
  className = "",
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className="block text-sm font-medium text-slate-900"
        >
          {label}
        </label>
      )}
      {hint && <p className="text-xs text-slate-500">{hint}</p>}
      <textarea
        id={id}
        className={`w-full rounded-md border bg-white px-3.5 py-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700/20 ${
          error
            ? "border-rose-400 focus:border-rose-600"
            : "border-slate-300 focus:border-teal-700"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-rose-700">{error}</p>}
    </div>
  );
}
