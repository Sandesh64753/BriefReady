"use client";

import { useEffect, useState } from "react";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { getHealthStatus } from "@/services/api";

export default function AppLayout({ title, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [health, setHealth] = useState(null);
  const [healthError, setHealthError] = useState("");

  useEffect(() => {
    let active = true;
    async function checkHealth() {
      try {
        const data = await getHealthStatus();
        if (active) {
          setHealth(data);
          setHealthError("");
        }
      } catch (err) {
        if (active) {
          setHealthError(err.message || "Backend API unreachable");
        }
      }
    }
    checkHealth();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={title}
          onMenuOpen={() => setSidebarOpen(true)}
          health={health}
          healthError={healthError}
        />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-10 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
