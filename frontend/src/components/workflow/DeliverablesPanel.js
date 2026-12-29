"use client";

import { useState } from "react";
import { Edit3, Plus, Trash2 } from "lucide-react";
import Button from "@/components/common/Button";
import StatusBadge from "@/components/common/StatusBadge";

export default function DeliverablesPanel({ deliverables, onChange }) {
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState("");

  function addDeliverable(e) {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const nextNum = deliverables.length + 1;
    onChange([
      ...deliverables,
      {
        id: `DEL-${String(nextNum).padStart(3, "0")}`,
        name: trimmed,
        description: "Manually added deliverable.",
        supporting_requirement_ids: [],
        status: "PENDING_CONFIRMATION",
        evidence_reference: null,
        manually_edited: true,
      },
    ]);
    setNewName("");
  }

  function cycleStatus(id) {
    const next = {
      CONFIRMED: "COMPLETED",
      COMPLETED: "PENDING_CONFIRMATION",
      PENDING_CONFIRMATION: "CONFIRMED",
    };
    onChange(
      deliverables.map((d) =>
        d.id === id
          ? { ...d, status: next[d.status] || "PENDING_CONFIRMATION", manually_edited: true }
          : d
      )
    );
  }

  function saveEdit(id) {
    const trimmed = draftName.trim();
    if (!trimmed) return;
    onChange(
      deliverables.map((d) =>
        d.id === id ? { ...d, name: trimmed, manually_edited: true } : d
      )
    );
    setEditingId(null);
  }

  function removeItem(id) {
    onChange(deliverables.filter((d) => d.id !== id));
  }

  return (
    <section className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-5">
      <div className="border-b border-slate-800 pb-4">
        <h3 className="text-base font-semibold text-white">
          Deliverables Checklist ({deliverables.length})
        </h3>
        <p className="text-xs text-slate-400">
          Confirmed deliverables trace to verified requirements. Click a status
          badge to update status.
        </p>
      </div>

      <form onSubmit={addDeliverable} className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add a deliverable item..."
          className="flex-1 rounded-md border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus:border-teal-500 focus:outline-none"
        />
        <Button type="submit" variant="secondaryDark" size="md">
          <Plus className="h-4 w-4" />
          Add Deliverable
        </Button>
      </form>

      {deliverables.length === 0 ? (
        <p className="text-sm text-slate-400">No deliverables generated yet.</p>
      ) : (
        <ul className="divide-y divide-slate-800">
          {deliverables.map((item) => (
            <li key={item.id} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-500">
                    {item.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => cycleStatus(item.id)}
                    title="Click to change status"
                    className="cursor-pointer"
                  >
                    <StatusBadge status={item.status} />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id);
                      setDraftName(item.name);
                    }}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    title="Edit deliverable"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-400"
                    title="Remove deliverable"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {editingId === item.id ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="flex-1 rounded border border-slate-700 bg-slate-950 px-3 py-1.5 text-sm text-white focus:border-teal-500 focus:outline-none"
                  />
                  <Button type="button" size="sm" onClick={() => saveEdit(item.id)}>
                    Save
                  </Button>
                </div>
              ) : (
                <p className="text-sm font-medium text-slate-100">{item.name}</p>
              )}

              <p className="text-xs text-slate-400">{item.description}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
