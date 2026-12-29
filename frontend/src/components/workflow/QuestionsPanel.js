"use client";

import { useState } from "react";
import { Check, Copy, Edit3, RefreshCw, Trash2 } from "lucide-react";
import Button from "@/components/common/Button";
import StatusBadge from "@/components/common/StatusBadge";

export default function QuestionsPanel({
  questions,
  onChange,
  onRegenerate,
  isRegenerating,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftText, setDraftText] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  function startEdit(q) {
    setEditingId(q.id);
    setDraftText(q.question_text);
  }

  function saveEdit(id) {
    const trimmed = draftText.trim();
    if (!trimmed) return;
    onChange(
      questions.map((q) =>
        q.id === id
          ? { ...q, question_text: trimmed, manually_edited: true }
          : q
      )
    );
    setEditingId(null);
  }

  function toggleStatus(id) {
    onChange(
      questions.map((q) =>
        q.id === id
          ? { ...q, status: q.status === "pending" ? "answered" : "pending" }
          : q
      )
    );
  }

  function cyclePriority(id) {
    const next = { HIGH: "MEDIUM", MEDIUM: "LOW", LOW: "HIGH" };
    onChange(
      questions.map((q) =>
        q.id === id
          ? { ...q, priority: next[q.priority] || "MEDIUM", manually_edited: true }
          : q
      )
    );
  }

  function removeQuestion(id) {
    onChange(questions.filter((q) => q.id !== id));
  }

  async function copyQuestion(q) {
    try {
      await navigator.clipboard.writeText(q.question_text);
      setCopiedId(q.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  }

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-semibold text-white">
            Clarification Questions ({questions.length})
          </h3>
          <p className="text-sm text-slate-400">
            Grounded in unresolved requirements and missing project details.
            Manually edited questions are preserved on regeneration.
          </p>
        </div>
        <Button
          type="button"
          variant="secondaryDark"
          size="sm"
          onClick={onRegenerate}
          disabled={isRegenerating}
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRegenerating ? "animate-spin" : ""}`}
          />
          Regenerate
        </Button>
      </div>

      {questions.length === 0 ? (
        <p className="text-sm text-slate-400">
          No open clarification questions remain.
        </p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {questions.map((q) => (
            <li key={q.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-500">{q.id}</span>
                  <button
                    type="button"
                    onClick={() => cyclePriority(q.id)}
                    title="Click to cycle priority"
                    className="cursor-pointer"
                  >
                    <StatusBadge status={q.priority} />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleStatus(q.id)}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                      q.status === "answered"
                        ? "border-teal-800 bg-teal-950/60 text-teal-300"
                        : "border-slate-700 bg-slate-800 text-slate-300"
                    }`}
                  >
                    {q.status === "answered" ? "Answered" : "Pending"}
                  </button>
                  {q.manually_edited && (
                    <span className="text-[11px] text-slate-500">(edited)</span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyQuestion(q)}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    title="Copy question"
                  >
                    {copiedId === q.id ? (
                      <Check className="h-3.5 w-3.5 text-teal-400" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => startEdit(q)}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    title="Edit question"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeQuestion(q.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                    title="Delete question"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {editingId === q.id ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={draftText}
                    onChange={(e) => setDraftText(e.target.value)}
                    className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white focus:border-teal-500 focus:outline-none"
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => saveEdit(q.id)}
                    >
                      Save
                    </Button>
                    <Button
                      type="button"
                      variant="secondaryDark"
                      size="sm"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              ) : (
                <p
                  className={`text-base ${
                    q.status === "answered"
                      ? "line-through text-slate-500"
                      : "text-slate-100"
                  }`}
                >
                  {q.question_text}
                </p>
              )}

              <p className="text-sm text-slate-400">Reason: {q.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
