import { Loader2 } from "lucide-react";

export default function LoadingState({ message = "Processing..." }) {
  return (
    <div
      role="status"
      className="flex items-center gap-2.5 rounded-md border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
    >
      <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
      <span>{message}</span>
    </div>
  );
}
