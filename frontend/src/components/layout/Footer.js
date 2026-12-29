import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <span className="flex h-5 w-5 items-center justify-center rounded bg-slate-900 text-[11px] font-bold text-white">
              B
            </span>
            BriefReady
          </div>
          <p className="max-w-xs text-xs leading-relaxed text-slate-600">
            Evidence-backed project brief review and requirement analysis
            platform. Built by Team Oni Protocol.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-xs sm:grid-cols-3">
          <div className="space-y-2">
            <p className="font-semibold text-slate-900">Product</p>
            <ul className="space-y-1.5 text-slate-600">
              <li>
                <Link href="/dashboard" className="hover:text-slate-900">
                  Workspace Overview
                </Link>
              </li>
              <li>
                <Link href="/analyze" className="hover:text-slate-900">
                  Analyse a Request
                </Link>
              </li>
              <li>
                <Link href="/briefs" className="hover:text-slate-900">
                  Brief Editor
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-slate-900">Workflow</p>
            <ul className="space-y-1.5 text-slate-600">
              <li>
                <Link href="/#how-it-works" className="hover:text-slate-900">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-slate-900">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-slate-900">
                  Architecture Principles
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="font-semibold text-slate-900">Team</p>
            <p className="text-slate-600">Team Oni Protocol</p>
            <p className="text-slate-500">Hackathon MVP</p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-4 lg:px-8 text-xs text-slate-500 sm:flex-row">
          <p>&copy; 2026 BriefReady &mdash; Team Oni Protocol.</p>
          <p>AI interprets. Python verifies. Humans approve.</p>
        </div>
      </div>
    </footer>
  );
}
