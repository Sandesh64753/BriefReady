import { WORKFLOW_STEPS } from "@/utils/constants";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-2.5">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-700">
            How It Works
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            A structured workflow from raw message to approved brief
          </h2>
          <p className="text-base text-slate-600">
            Every step separates interpretation from verification so assumptions
            are never mistaken for client commitments.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-slate-200 bg-white p-6 space-y-2"
            >
              <span className="font-mono text-xs font-semibold text-teal-700">
                STEP {item.step}
              </span>
              <h3 className="text-base font-semibold text-slate-900">
                {item.title}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
