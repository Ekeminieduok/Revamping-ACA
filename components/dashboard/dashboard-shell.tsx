
"use client";

import { useState } from "react";
import { XIcon } from "@phosphor-icons/react";

import DashboardSidebar from "./dashboard-sidebar";
import DashboardHeader from "./dashboard-header";

import type { AppRole } from "@/lib/auth/permissions";

type Props = {
  children: React.ReactNode;
  user: {
    fullName: string;
    role: AppRole;
  };
};

export default function DashboardShell({
  children,
  user,
}: Props) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      <div className="hidden w-64 shrink-0 border-r border-slate-200 lg:block">
        <div className="sticky top-0 h-screen">
          <DashboardSidebar role={user.role} />
        </div>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-900/40"
            onClick={() => setSidebarOpen(false)}
          />

          <div className="relative h-full w-72 max-w-[85vw] bg-white shadow-xl">
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setSidebarOpen(false)}
              className="absolute right-3 top-5 z-10 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <XIcon size={20} />
            </button>

            <DashboardSidebar
              role={user.role}
              onNavigate={() => setSidebarOpen(false)}
            />
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <DashboardHeader
          fullName={user.fullName}
          role={user.role}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <div className="mx-auto w-full max-w-7xl p-5 md:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
