"use client";

import { useState } from "react";
import { AlertCircle, Send } from "lucide-react";
import Button from "@/components/common/Button";
import LoadingState from "@/components/common/LoadingState";
import StatusBadge from "@/components/common/StatusBadge";
import Textarea from "@/components/common/Textarea";

export default function ClientReplyPanel({
  onSubmitReply,
  changes,
  isSubmitting,
  error,
}) {
  const [replyText, setReplyText] = useState("");
  const [validationError, setValidationError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) {
      setValidationError("Please paste the client's reply before submitting.");
      return;
    }
    setValidationError("");
    const ok = await onSubmitReply(trimmed);
    if (ok) {
      setReplyText("");
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-white">
            Process Client Reply
          </h3>
          <p className="text-xs text-slate-400">
            Paste a follow-up message from the client. BriefReady analyses the
            reply independently, verifies new quotes against the reply text,
            detects conflicts, and recalculates readiness.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Textarea
            id="client-reply"
            label="Client reply message"
            dark
            rows={5}
            value={replyText}
            onChange={(e) => {
              setReplyText(e.target.value);
              if (validationError) setValidationError("");
            }}
            placeholder="The website should launch by 15 February. My budget is around ₹30,000. We already have product photographs. Customers should place orders online, but payment will happen at the shop."
            error={validationError}
          />
          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              <Send className="h-4 w-4" />
              {isSubmitting ? "Processing Reply..." : "Analyse Client Reply"}
            </Button>
          </div>
        </form>

        {isSubmitting && (
          <LoadingState
            dark
            message="Validating client reply and comparing against previous analysis..."
          />
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-md border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{error}</span>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h3 className="text-base font-semibold text-white">
            Requirement Change Summary ({changes.length})
          </h3>
          <p className="text-xs text-slate-400">
            Comparison between previous validated state and updated state.
          </p>
        </div>

        {changes.length === 0 ? (
          <p className="text-sm text-slate-400">
            Submit a client reply above to view newly confirmed, resolved,
            updated, or conflicting items.
          </p>
        ) : (
          <ul className="divide-y divide-slate-800">
            {changes.map((c, idx) => (
              <li key={`${c.topic}-${idx}`} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.change_type} />
                    <span className="text-sm font-medium text-white">
                      {c.topic}
                    </span>
                  </div>
                  {c.requires_human_review && (
                    <StatusBadge status="REQUIRES_REVIEW" />
                  )}
                </div>
                <p className="text-xs text-slate-300">{c.explanation}</p>
                {(c.previous_value || c.new_value) && (
                  <div className="grid gap-2 pt-1 text-xs sm:grid-cols-2">
                    {c.previous_value && (
                      <div className="rounded border border-slate-800 bg-slate-950 p-2 text-slate-400">
                        <span className="font-semibold text-slate-500">
                          Previous:{" "}
                        </span>
                        {c.previous_value}
                      </div>
                    )}
                    {c.new_value && (
                      <div className="rounded border border-slate-800 bg-slate-950 p-2 text-slate-200">
                        <span className="font-semibold text-teal-400">New: </span>
                        {c.new_value}
                      </div>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
