"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FileSearch,
  FileText,
  GitBranch,
  LayoutDashboard,
  Settings,
  X,
} from "lucide-react";
import { WORKSPACE_NAV_ITEMS } from "@/utils/constants";

const ICON_MAP = {
  LayoutDashboard,
  FileSearch,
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
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-slate-200 bg-white transition-transform duration-150 lg:static lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-14 items-center justify-between border-b border-slate-200 px-5">
          <Link
            href="/"
            className="flex items-center gap-2 text-base font-semibold tracking-tight text-slate-900"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-slate-900 text-xs font-bold text-white">
              B
            </span>
            BriefReady
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Workspace">
          {WORKSPACE_NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.icon] || FileText;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    isActive ? "text-teal-700" : "text-slate-400"
                  }`}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 px-4 py-3 text-xs text-slate-500">
          <p className="font-medium text-slate-700">Team Oni Protocol</p>
          <p>Phase 1 Foundation MVP</p>
        </div>
      </aside>
    </>
  );
}
