"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import Button from "@/components/common/Button";
import StatusBadge from "@/components/common/StatusBadge";

export default function ApprovalPanel({
  readiness,
  approval,
  onApprove,
  isApproving,
  error,
}) {
  const [reviewerLabel, setReviewerLabel] = useState("Session Reviewer");
  const [notes, setNotes] = useState("");

  const warnings = [
    ...(readiness?.blocking_decisions || []),
    ...(readiness?.non_blocking_decisions || []),
  ];

  async function handleApprove(e) {
    e.preventDefault();
    await onApprove({ reviewerLabel, notes: notes.trim() || null });
  }

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-base font-semibold text-white">
            Human Review &amp; Brief Approval
          </h3>
          <p className="text-xs text-slate-400">
            Approval is an explicit human decision. Outstanding warnings remain
            visible in the approved record.
          </p>
        </div>
        <StatusBadge
          status={approval?.status === "approved" ? "APPROVED" : "PENDING"}
        />
      </div>

      {warnings.length > 0 && (
        <div className="rounded-md border border-amber-800/70 bg-amber-950/30 p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
            <AlertTriangle className="h-4 w-4 text-amber-400" />
            Outstanding Warnings ({warnings.length})
          </div>
          <ul className="list-disc space-y-1 pl-5 text-xs text-amber-200/90">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {approval?.status === "approved" ? (
        <div className="rounded-md border border-teal-800 bg-teal-950/40 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-teal-300">
            <CheckCircle2 className="h-4 w-4 text-teal-400" />
            Brief Approved
          </div>
          <p className="text-xs text-slate-300">
            Reviewed by <span className="font-medium text-white">{approval.reviewed_by}</span>{" "}
            at <span className="font-mono">{approval.approved_at}</span>
          </p>
          {approval.notes && (
            <p className="text-xs text-slate-400">Notes: {approval.notes}</p>
          )}
        </div>
      ) : (
        <form onSubmit={handleApprove} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="reviewer-label"
                className="block text-xs font-medium text-slate-300"
              >
                Session Reviewer Label
              </label>
              <input
                id="reviewer-label"
                type="text"
                value={reviewerLabel}
                onChange={(e) => setReviewerLabel(e.target.value)}
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-teal-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="approval-notes"
                className="block text-xs font-medium text-slate-300"
              >
                Approval Notes (optional)
              </label>
              <input
                id="approval-notes"
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g., Confirmed scope with client on call"
                className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {error && <p className="text-xs text-rose-400">{error}</p>}

          <div className="flex justify-end">
            <Button type="submit" variant="primary" disabled={isApproving}>
              <CheckCircle2 className="h-4 w-4" />
              {isApproving ? "Recording Approval..." : "Approve Final Brief"}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
