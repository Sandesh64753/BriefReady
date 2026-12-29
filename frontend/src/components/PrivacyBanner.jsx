export default function PrivacyBanner({ aiProvider }) {
  const providerLabel = aiProvider ? aiProvider.toUpperCase() : "the configured AI provider";

  return (
    <div
      role="note"
      className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700"
    >
      <span className="font-semibold text-slate-900">Privacy Notice:</span>{" "}
      Submitted client messages are sent to{" "}
      <span className="font-medium text-slate-900">{providerLabel}</span> via the
      BriefReady backend for requirement analysis. Text is not stored in a database
      or logged on the server.
    </div>
  );
}
