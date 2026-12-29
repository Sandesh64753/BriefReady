import {
  AlertCircle,
  CheckSquare,
  FileText,
  HelpCircle,
  SearchCheck,
  ShieldCheck,
} from "lucide-react";

const FEATURES = [
  {
    icon: SearchCheck,
    title: "Requirement understanding",
    description:
      "Extracts functional goals, constraints, and exclusions from unstructured client emails and messages.",
  },
  {
    icon: ShieldCheck,
    title: "Evidence-backed classification",
    description:
      "Distinguishes CONFIRMED, UNCLEAR, and MISSING items with exact supporting quotes from the original text.",
  },
  {
    icon: AlertCircle,
    title: "Missing information detection",
    description:
      "Deterministically checks for absent essentials such as payment methods, timelines, and acceptance criteria.",
  },
  {
    icon: HelpCircle,
    title: "Clarification question generation",
    description:
      "Produces prioritized questions you can send directly to the client before estimating scope or cost.",
  },
  {
    icon: FileText,
    title: "Structured project briefs",
    description:
      "Assembles confirmed requirements and deliverables into an editable, document-style project brief.",
  },
  {
    icon: CheckSquare,
    title: "Human approval",
    description:
      "Keeps freelancers, developers, and project managers in full control before any brief is finalized.",
  },
];

export default function Features() {
  return (
    <section id="features" className="border-b border-slate-800 bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-10 space-y-12">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-400">
            Capabilities
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Built for clarity before quotation begins
          </h2>
        </div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-md border border-slate-800 bg-slate-900 text-teal-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-slate-400">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>

        <div className="rounded-lg border border-slate-800 bg-slate-900 p-6 sm:p-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
              Product Principle
            </p>
            <h3 className="text-xl font-bold text-white">
              AI interprets. Python verifies. Humans approve.
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-slate-300">
              Language models are helpful for structuring messy prose, but they
              should never silently confirm their own assumptions. BriefReady
              verifies every claim against the client&apos;s exact words and
              requires human sign-off before a brief is ready to quote.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
