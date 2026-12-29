"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  ArchiveRestore,
  ArrowRight,
  Download,
  Edit3,
  MessageSquare,
  Trash2,
} from "lucide-react";
import Button from "@/components/common/Button";
import StatusBadge from "@/components/common/StatusBadge";
import { formatRelativeDate } from "@/utils/helpers";

export default function ChatHistoryList({
  conversations,
  activeId,
  onOpen,
  onRename,
  onArchive,
  onRestore,
  onDelete,
  onExport,
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  function handleOpen(id) {
    onOpen(id);
    router.push(`/analyze?conversationId=${encodeURIComponent(id)}`);
  }

  function handleSaveRename(id) {
    if (draftTitle.trim()) {
      onRename(id, draftTitle.trim());
    }
    setEditingId(null);
  }

  function handleDownload(conv) {
    const json = onExport(conv.id);
    if (!json) return;
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${conv.projectTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "briefready"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <ul className="space-y-4">
      {conversations.map((conv) => {
        const lastMsg = conv.messages?.[conv.messages.length - 1];
        const readinessStatus = conv.projectContext?.readiness?.status;
        const isActive = conv.id === activeId;

        return (
          <li
            key={conv.id}
            className={`rounded-lg border p-5 transition-colors ${
              isActive
                ? "border-teal-700 bg-slate-900"
                : "border-slate-800 bg-slate-900/80 hover:border-slate-700"
            }`}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  {editingId === conv.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={draftTitle}
                        onChange={(e) => setDraftTitle(e.target.value)}
                        className="rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-base text-white focus:border-teal-500 focus:outline-none"
                      />
                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleSaveRename(conv.id)}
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
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleOpen(conv.id)}
                      className="text-left text-lg font-semibold text-white hover:text-teal-400 transition-colors"
                    >
                      {conv.projectTitle}
                    </button>
                  )}

                  <StatusBadge status={conv.status.toUpperCase()} />
                  {readinessStatus && <StatusBadge status={readinessStatus} />}
                </div>

                {lastMsg && (
                  <p className="line-clamp-2 text-sm text-slate-300">
                    {lastMsg.content}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="h-3.5 w-3.5" />
                    {conv.messages?.length || 0} messages
                  </span>
                  <span>Created: {formatRelativeDate(conv.createdAt)}</span>
                  <span>Updated: {formatRelativeDate(conv.updatedAt)}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() => handleOpen(conv.id)}
                >
                  Open
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>

                <button
                  type="button"
                  onClick={() => {
                    setEditingId(conv.id);
                    setDraftTitle(conv.projectTitle);
                  }}
                  className="rounded border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white"
                  title="Rename conversation"
                >
                  <Edit3 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDownload(conv)}
                  className="rounded border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-white"
                  title="Export conversation JSON"
                >
                  <Download className="h-4 w-4" />
                </button>

                {conv.status === "archived" ? (
                  <button
                    type="button"
                    onClick={() => onRestore(conv.id)}
                    className="rounded border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-teal-400"
                    title="Restore conversation"
                  >
                    <ArchiveRestore className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onArchive(conv.id)}
                    className="rounded border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-amber-400"
                    title="Archive conversation"
                  >
                    <Archive className="h-4 w-4" />
                  </button>
                )}

                {confirmDeleteId === conv.id ? (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onDelete(conv.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded bg-rose-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-rose-600"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded border border-slate-700 px-2 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(conv.id)}
                    className="rounded border border-slate-700 bg-slate-800 p-2 text-slate-300 hover:text-rose-400"
                    title="Delete conversation"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
