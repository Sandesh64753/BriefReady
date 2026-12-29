"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Button from "@/components/common/Button";

export default function LandingHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/95 backdrop-blur-xs">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-xl font-semibold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded bg-teal-600 text-sm font-bold text-white">
            B
          </span>
          BriefReady
        </Link>

        <nav
          className="hidden items-center gap-8 text-base font-medium text-slate-300 md:flex"
          aria-label="Primary"
        >
          <Link href="/dashboard" className="hover:text-white transition-colors">
            Product
          </Link>
          <Link href="/#how-it-works" className="hover:text-white transition-colors">
            How it works
          </Link>
          <Link href="/#features" className="hover:text-white transition-colors">
            Features
          </Link>
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <Link
            href="/dashboard"
            className="text-base font-medium text-slate-300 hover:text-white transition-colors"
          >
            Open Workspace
          </Link>
          <Button href="/analyze" variant="primary" size="md">
            Analyse a Request
          </Button>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="rounded-md p-2 text-slate-300 hover:bg-slate-800 hover:text-white md:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-800 bg-slate-900 px-4 py-4 space-y-3 md:hidden">
          <nav className="flex flex-col space-y-2 text-base font-medium text-slate-200">
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 hover:bg-slate-800"
            >
              Product
            </Link>
            <Link
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 hover:bg-slate-800"
            >
              How it works
            </Link>
            <Link
              href="/#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 hover:bg-slate-800"
            >
              Features
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="rounded-md px-3 py-2 hover:bg-slate-800"
            >
              Open Workspace
            </Link>
          </nav>
          <div className="pt-2">
            <Button
              href="/analyze"
              variant="primary"
              size="md"
              className="w-full"
              onClick={() => setMobileOpen(false)}
            >
              Analyse a Request
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
