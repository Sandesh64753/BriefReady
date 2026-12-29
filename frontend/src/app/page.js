import Link from "next/link";
import Button from "@/components/common/Button";
import Features from "@/components/landing/Features";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Footer from "@/components/layout/Footer";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-slate-900"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded bg-slate-900 text-sm font-bold text-white">
              B
            </span>
            BriefReady
          </Link>

          <nav
            className="hidden items-center gap-8 text-base font-medium text-slate-600 md:flex"
            aria-label="Primary"
          >
            <Link href="/dashboard" className="hover:text-slate-900">
              Product
            </Link>
            <Link href="/#how-it-works" className="hover:text-slate-900">
              How it works
            </Link>
            <Link href="/#features" className="hover:text-slate-900">
              Features
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="hidden text-base font-medium text-slate-700 hover:text-slate-900 sm:inline-block"
            >
              Open Workspace
            </Link>
            <Button href="/analyze" variant="primary" size="md">
              Analyse a Request
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Hero />
        <HowItWorks />
        <Features />
      </main>

      <Footer />
    </div>
  );
}
