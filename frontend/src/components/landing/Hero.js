import { ArrowRight } from "lucide-react";
import Button from "@/components/common/Button";
import ProductPreview from "@/components/landing/ProductPreview";

export default function Hero() {
  return (
    <section className="border-b border-slate-800 bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-10 space-y-12">
        <div className="max-w-4xl space-y-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-teal-400">
            Project Brief Review &amp; Requirement Analysis
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-tight">
            Turn unclear client requests into clear project briefs.
          </h1>
          <p className="max-w-3xl text-lg sm:text-xl leading-relaxed text-slate-300">
            Understand project requirements, identify missing information and
            prepare a structured project brief before development begins.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Button href="/analyze" variant="primary" size="lg" className="text-base px-6 py-3">
              Analyse a Request
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button href="/#how-it-works" variant="secondary" size="lg" className="text-base px-6 py-3">
              See How It Works
            </Button>
          </div>
        </div>

        <ProductPreview />
      </div>
    </section>
  );
}
