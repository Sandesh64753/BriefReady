import { WORKFLOW_STEPS } from "@/utils/constants";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="border-b border-slate-800 bg-slate-900/40">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 space-y-10">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-400">
            How It Works
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            A structured workflow from raw message to approved brief
          </h2>
          <p className="text-base sm:text-lg text-slate-300">
            Every step separates interpretation from verification so assumptions
            are never mistaken for client commitments.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => (
            <div
              key={item.step}
              className="rounded-lg border border-slate-800 bg-slate-900 p-6 space-y-2.5"
            >
              <span className="font-mono text-xs font-semibold text-teal-400">
                STEP {item.step}
              </span>
              <h3 className="text-base sm:text-lg font-semibold text-white">
                {item.title}
              </h3>
              <p className="text-sm sm:text-base leading-relaxed text-slate-400">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
