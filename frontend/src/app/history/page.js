"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, History, Plus, Search, Trash2, Upload } from "lucide-react";
import Button from "@/components/common/Button";
import EmptyState from "@/components/common/EmptyState";
import ChatHistoryList from "@/components/history/ChatHistoryList";
import AppLayout from "@/components/layout/AppLayout";
import { useConversations } from "@/hooks/useConversations";

export default function HistoryPage() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const {
    activeId,
    hydrated,
    storageError,
    openConversation,
    renameConversation,
    deleteConversation,
    archiveConversation,
    restoreConversation,
    searchConversations,
    exportConversation,
    importConversation,
    clearAllConversations,
  } = useConversations();

  const [query, setQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [importError, setImportError] = useState("");

  const filtered = hydrated
    ? searchConversations(query, { includeArchived: showArchived })
    : [];

  function handleStartNew() {
    openConversation(null);
    router.push("/analyze?new=1");
  }

  async function handleImportFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError("");
    try {
      const text = await file.text();
      const res = importConversation(text);
      if (!res.ok) {
        setImportError(res.error || "Failed to import conversation.");
      }
    } catch {
      setImportError("Unable to read selected JSON file.");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <AppLayout title="Chat History">
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-white">
              Saved Project Conversations
            </h2>
            <p className="text-sm text-slate-400">
              Reopen any project to restore its requirements, brief, questions,
              and continue with full AI context.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondaryDark"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Import JSON
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleStartNew}>
              <Plus className="h-4 w-4" />
              New Conversation
            </Button>
          </div>
        </div>

        <div className="rounded-md border border-slate-800 bg-slate-900/70 px-4 py-3 text-sm text-slate-300">
          <span className="font-semibold text-white">Local Browser Storage:</span>{" "}
          Conversations are saved in this browser&apos;s{" "}
          <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-xs">
            localStorage
          </code>
          . Clearing browser data or using private/incognito windows may remove
          saved projects, and data is not synced across devices. Use Export JSON
          to back up important projects.
        </div>

        {(storageError || importError) && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-md border border-rose-800 bg-rose-950/60 px-4 py-3 text-sm text-rose-200"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{importError || storageError}</span>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by project title or message content..."
              className="w-full rounded-md border border-slate-700 bg-slate-900 py-2 pl-9 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowArchived(false)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                !showArchived
                  ? "bg-teal-600 text-white"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              Active
            </button>
            <button
              type="button"
              onClick={() => setShowArchived(true)}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                showArchived
                  ? "bg-teal-600 text-white"
                  : "border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800"
              }`}
            >
              Archived
            </button>

            {confirmClearAll ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    clearAllConversations();
                    setConfirmClearAll(false);
                  }}
                  className="rounded bg-rose-700 px-3 py-2 text-xs font-medium text-white hover:bg-rose-600"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded border border-slate-700 px-2.5 py-2 text-xs text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-300 hover:text-rose-400"
                title="Clear all saved conversations"
              >
                <Trash2 className="h-4 w-4" />
                Clear All
              </button>
            )}
          </div>
        </div>

        {!hydrated ? (
          <p className="text-sm text-slate-400">Loading saved conversations...</p>
        ) : filtered.length === 0 ? (
          <EmptyState
            dark
            icon={History}
            title={
              showArchived
                ? "No archived conversations"
                : query
                  ? "No matching conversations"
                  : "No saved project conversations yet"
            }
            description={
              showArchived
                ? "Archived projects will appear here."
                : "Start a new analysis to create your first persistent project conversation."
            }
            actionLabel={showArchived ? undefined : "Start New Analysis"}
            actionHref={showArchived ? undefined : "/analyze?new=1"}
          />
        ) : (
          <ChatHistoryList
            conversations={filtered}
            activeId={activeId}
            onOpen={openConversation}
            onRename={renameConversation}
            onArchive={archiveConversation}
            onRestore={restoreConversation}
            onDelete={deleteConversation}
            onExport={exportConversation}
          />
        )}
      </div>
    </AppLayout>
  );
}
