import StatusBadge from "@/components/common/StatusBadge";

export default function ProductPreview() {
  return (
    <div className="rounded-lg border border-slate-200 bg-white shadow-xs overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
        <span className="font-medium text-slate-700">
          BriefReady — Requirement Verification Preview
        </span>
        <StatusBadge status="PREVIEW" />
      </div>

      <div className="grid divide-y divide-slate-200 lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        <div className="p-5 lg:col-span-5 space-y-3 bg-slate-50/50">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Original Client Message
          </p>
          <blockquote className="rounded-md border border-slate-200 bg-white p-3.5 text-xs leading-relaxed text-slate-700">
            &ldquo;Hi, I need a modern website for my bakery where customers can
            order products online. I need it soon, but my budget is limited. We
            definitely need a menu page with prices, though I am not sure yet
            about delivery vs pickup. No mobile app needed.&rdquo;
          </blockquote>
          <p className="text-[11px] text-slate-500">
            Every classification below is anchored to an exact substring or
            flagged as missing.
          </p>
        </div>

        <div className="p-5 lg:col-span-7 space-y-3">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <StatusBadge status="CONFIRMED" />
                <span className="text-xs font-medium text-slate-900">
                  Menu page with pricing &amp; online ordering
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Evidence: &ldquo;We definitely need a menu page with prices&rdquo;
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <StatusBadge status="UNCLEAR" />
                <span className="text-xs font-medium text-slate-900">
                  Delivery vs. pickup workflow &amp; target deadline
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Evidence: &ldquo;not sure yet about delivery vs pickup&rdquo;,
                &ldquo;I need it soon&rdquo;
              </p>
            </div>
          </div>

          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <StatusBadge status="MISSING" />
                <span className="text-xs font-medium text-slate-900">
                  Payment gateway &amp; numeric budget range
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Not provided in client message — clarification question queued.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
