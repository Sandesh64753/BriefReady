export default function Textarea({
  id,
  label,
  hint,
  error,
  dark = false,
  className = "",
  ...props
}) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={id}
          className={`block text-base font-medium ${
            dark ? "text-slate-200" : "text-slate-900"
          }`}
        >
          {label}
        </label>
      )}
      {hint && (
        <p className={`text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>
          {hint}
        </p>
      )}
      <textarea
        id={id}
        className={`w-full rounded-md border px-4 py-3.5 text-base leading-relaxed focus:outline-none focus:ring-2 focus:ring-teal-500/30 ${
          dark
            ? "bg-slate-950 text-slate-100 placeholder:text-slate-500"
            : "bg-white text-slate-900 placeholder:text-slate-400"
        } ${
          error
            ? "border-rose-500 focus:border-rose-500"
            : dark
              ? "border-slate-700 focus:border-teal-500"
              : "border-slate-300 focus:border-teal-700"
        } ${className}`}
        {...props}
      />
      {error && (
        <p
          className={`text-sm font-medium ${
            dark ? "text-rose-400" : "text-rose-700"
          }`}
        >
          {error}
        </p>
      )}
    </div>
  );
}
