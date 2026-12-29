"use client";

import { Menu } from "lucide-react";

export default function Header({ title, onMenuOpen, health, healthError }) {
  const isOnline = health?.status === "ok";

  return (
    <header className="flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900 px-5 sm:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-base font-semibold text-white sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1.5 rounded border px-3 py-1 font-medium ${
            isOnline
              ? "border-teal-800 bg-teal-950/70 text-teal-300"
              : healthError
                ? "border-rose-800 bg-rose-950/70 text-rose-300"
                : "border-slate-700 bg-slate-800 text-slate-300"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              isOnline
                ? "bg-teal-400"
                : healthError
                  ? "bg-rose-400"
                  : "bg-slate-400"
            }`}
          />
          {isOnline
            ? "API Connected"
            : healthError
              ? "API Offline"
              : "Checking API"}
        </span>
      </div>
    </header>
  );
}
