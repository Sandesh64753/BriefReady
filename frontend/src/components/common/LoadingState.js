import { Loader2 } from "lucide-react";

export default function LoadingState({
  message = "Processing...",
  dark = false,
}) {
  return (
    <div
      role="status"
      className={`flex items-center gap-2.5 rounded-md border px-4 py-3 text-sm ${
        dark
          ? "border-slate-700 bg-slate-800/80 text-slate-200"
          : "border-slate-200 bg-slate-50 text-slate-700"
      }`}
    >
      <Loader2 className="h-4 w-4 animate-spin text-teal-500" />
      <span>{message}</span>
    </div>
  );
}
