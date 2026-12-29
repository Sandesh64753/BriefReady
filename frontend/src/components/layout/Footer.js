import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:px-10 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-2.5">
          <div className="flex items-center gap-2.5 text-base font-semibold text-white">
            <span className="flex h-6 w-6 items-center justify-center rounded bg-teal-600 text-xs font-bold text-white">
              B
            </span>
            BriefReady
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-slate-400">
            Evidence-backed project brief review and requirement analysis
            platform. Built by Team Oni Protocol.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3">
          <div className="space-y-2.5">
            <p className="font-semibold text-white">Product</p>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link href="/dashboard" className="hover:text-white">
                  Workspace Overview
                </Link>
              </li>
              <li>
                <Link href="/analyze" className="hover:text-white">
                  Analyse a Request
                </Link>
              </li>
              <li>
                <Link href="/briefs" className="hover:text-white">
                  Brief Editor
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="font-semibold text-white">Workflow</p>
            <ul className="space-y-2 text-slate-400">
              <li>
                <Link href="/#how-it-works" className="hover:text-white">
                  How It Works
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-white">
                  Features
                </Link>
              </li>
              <li>
                <Link href="/how-it-works" className="hover:text-white">
                  Architecture Principles
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-2.5">
            <p className="font-semibold text-white">Team</p>
            <p className="text-slate-300">Team Oni Protocol</p>
            <p className="text-slate-500">Hackathon MVP</p>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 bg-slate-900/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 sm:px-6 lg:px-10 text-xs sm:text-sm text-slate-400 sm:flex-row">
          <p>&copy; 2026 BriefReady &mdash; Team Oni Protocol.</p>
          <p>AI interprets. Python verifies. Humans approve.</p>
        </div>
      </div>
    </footer>
  );
}
