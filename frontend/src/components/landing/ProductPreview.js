import StatusBadge from "@/components/common/StatusBadge";

export default function ProductPreview() {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900/90 px-5 py-4 text-sm sm:px-6">
        <span className="font-medium text-slate-200">
          BriefReady — Requirement Verification Preview
        </span>
        <StatusBadge status="PREVIEW" />
      </div>

      <div className="grid divide-y divide-slate-800 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="p-6 sm:p-7 lg:col-span-5 space-y-4 bg-slate-950/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Original Client Message
          </p>
          <blockquote className="rounded-md border border-slate-800 bg-slate-900 p-4 sm:p-5 text-sm sm:text-base leading-relaxed text-slate-200">
            &ldquo;Hi, I need a modern website for my bakery where customers can
            order products online. I need it soon, but my budget is limited. We
            definitely need a menu page with prices, though I am not sure yet
            about delivery vs pickup. No mobile app needed.&rdquo;
          </blockquote>
          <p className="text-xs sm:text-sm text-slate-400">
            Every classification below is anchored to an exact substring or
            flagged as missing.
          </p>
        </div>

        <div className="p-6 sm:p-7 lg:col-span-7 space-y-5">
          <div className="border-b border-slate-800 pb-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="CONFIRMED" />
              <span className="text-sm sm:text-base font-medium text-white">
                Menu page with pricing &amp; online ordering
              </span>
            </div>
            <p className="text-sm text-slate-400">
              Evidence: &ldquo;We definitely need a menu page with prices&rdquo;
            </p>
          </div>

          <div className="border-b border-slate-800 pb-4 space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="UNCLEAR" />
              <span className="text-sm sm:text-base font-medium text-white">
                Delivery vs. pickup workflow &amp; target deadline
              </span>
            </div>
            <p className="text-sm text-slate-400">
              Evidence: &ldquo;not sure yet about delivery vs pickup&rdquo;,
              &ldquo;I need it soon&rdquo;
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <StatusBadge status="MISSING" />
              <span className="text-sm sm:text-base font-medium text-white">
                Payment gateway &amp; numeric budget range
              </span>
            </div>
            <p className="text-sm text-slate-400">
              Not provided in client message — clarification question queued.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
