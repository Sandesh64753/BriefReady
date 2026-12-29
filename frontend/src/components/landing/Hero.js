import Button from "@/components/common/Button";
import ProductPreview from "@/components/landing/ProductPreview";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-6 py-14 sm:py-20 space-y-10">
        <div className="max-w-2xl space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700">
            Project Brief Review &amp; Requirement Analysis
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl leading-tight">
            Turn unclear client requests into clear project briefs.
          </h1>
          <p className="text-base leading-relaxed text-slate-600">
            Understand project requirements, identify missing information and
            prepare a structured project brief before development begins.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button href="/analyze" variant="primary" size="lg">
              Analyse a Request
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button href="/#how-it-works" variant="secondary" size="lg">
              See How It Works
            </Button>
          </div>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}
