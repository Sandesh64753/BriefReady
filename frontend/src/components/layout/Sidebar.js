"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileSearch,
  FileText,
  GitBranch,
  History,
  LayoutDashboard,
  Settings,
  X,
} from "lucide-react";
import { WORKSPACE_NAV_ITEMS } from "@/utils/constants";

const ICON_MAP = {
  LayoutDashboard,
  FileSearch,
  History,
  FileText,
  GitBranch,
  Settings,
};

export default function Sidebar({ open, onClose }) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-slate-800 bg-slate-900 text-slate-100 transition-transform duration-150 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-white"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded bg-teal-600 text-sm font-bold text-white">
              B
            </span>
            BriefReady
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 px-4 py-5" aria-label="Workspace">
          {WORKSPACE_NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.icon] || FileText;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-md px-3.5 py-2.5 text-[15px] font-medium transition-colors ${
                  isActive
                    ? "bg-slate-800 text-white"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-100"
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive ? "text-teal-400" : "text-slate-500"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-800 px-6 py-4 text-xs text-slate-400">
          <p className="font-medium text-slate-200">Team Oni Protocol</p>
          <p className="mt-0.5 text-slate-500">Phase 1 Foundation MVP</p>
        </div>
      </aside>
    </>
  );
}
