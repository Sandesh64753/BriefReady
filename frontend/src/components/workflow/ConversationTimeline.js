import { Clock, MessageSquare, Sparkles } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import { formatRelativeDate } from "@/utils/helpers";

export default function ConversationTimeline({ messages = [], timeline = [] }) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="lg:col-span-7 rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h3 className="text-lg font-semibold text-white">
            Conversation Messages ({messages.length})
          </h3>
          <p className="text-sm text-slate-400">
            Client messages and AI analysis summaries are stored locally in your
            browser.
          </p>
        </div>

        {messages.length === 0 ? (
          <p className="text-sm text-slate-400">No messages recorded yet.</p>
        ) : (
          <ul className="space-y-3">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <li
                  key={msg.id}
                  className={`rounded-md border p-4 space-y-2 ${
                    isUser
                      ? "border-slate-700 bg-slate-950"
                      : "border-teal-900/60 bg-teal-950/20"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      {isUser ? (
                        <MessageSquare className="h-3.5 w-3.5 text-slate-400" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5 text-teal-400" />
                      )}
                      <span className="font-semibold text-slate-200">
                        {isUser ? "Client" : "BriefReady"}
                      </span>
                      <StatusBadge status={msg.message_type} />
                    </div>
                    <span className="text-slate-400">
                      {formatRelativeDate(msg.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">
                    {msg.content}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="lg:col-span-5 rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h3 className="text-lg font-semibold text-white">
            Project Timeline ({timeline.length})
          </h3>
          <p className="text-sm text-slate-400">
            Chronological history of requirement updates and reviews.
          </p>
        </div>

        {timeline.length === 0 ? (
          <p className="text-sm text-slate-400">No timeline events yet.</p>
        ) : (
          <ol className="space-y-3 border-l border-slate-800 pl-4">
            {timeline.map((event) => (
              <li key={event.id} className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Clock className="h-3 w-3 text-teal-400" />
                  <span>{formatRelativeDate(event.timestamp)}</span>
                </div>
                <p className="text-sm text-slate-200">{event.label}</p>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
