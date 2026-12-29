"use client";

import { Menu } from "lucide-react";

export default function Header({ title, onMenuOpen, health, healthError }) {
  const isOnline = health?.status === "ok";

  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm font-semibold text-slate-900 sm:text-base">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-medium ${
            isOnline
              ? "border-teal-200 bg-teal-50 text-teal-800"
              : healthError
                ? "border-rose-200 bg-rose-50 text-rose-800"
                : "border-slate-200 bg-slate-50 text-slate-600"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isOnline
                ? "bg-teal-600"
                : healthError
                  ? "bg-rose-600"
                  : "bg-slate-400"
            }`}
          />
          {isOnline
            ? `API Connected`
            : healthError
              ? "API Offline"
              : "Checking API"}
        </span>
      </div>
    </header>
  );
}
