
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  SquaresFourIcon,
  BuildingsIcon,
  UsersThreeIcon,
  UserCheckIcon,
  ClipboardTextIcon,
  ClockCounterClockwiseIcon,
  FileTextIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react";

import {
  dashboardNavigation,
  type NavigationItem,
} from "@/lib/navigation/dashboard-nav";

import type { AppRole } from "@/lib/auth/permissions";

const icons = {
  dashboard: SquaresFourIcon,
  building: BuildingsIcon,
  users: UsersThreeIcon,
  "user-check": UserCheckIcon,
  clipboard: ClipboardTextIcon,
  history: ClockCounterClockwiseIcon,
  file: FileTextIcon,
};

type Props = {
  role: AppRole;
  onNavigate?: () => void;
};

export default function DashboardSidebar({
  role,
  onNavigate,
}: Props) {
  const pathname = usePathname();

  const navigation = dashboardNavigation[role];

  return (
    <aside className="flex h-full flex-col bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
          <ShieldCheckIcon size={24} weight="duotone" />
        </div>

        <div>
          <h1 className="text-lg font-bold tracking-tight text-slate-900">
            Auto-Clearance
          </h1>

          <p className="text-xs text-slate-500">
            NYSC Management
          </p>
        </div>
      </div>

      <nav
        aria-label="Dashboard navigation"
        className="flex-1 space-y-1 overflow-y-auto px-4 py-6"
      >
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        {navigation.map((item: NavigationItem) => {
          const Icon = icons[item.icon];

          const active =
            pathname === item.href ||
            pathname.startsWith(`${item.href}/`);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon
                size={20}
                weight={active ? "fill" : "regular"}
              />

              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-100 p-5">
        <p className="text-xs text-slate-400">
          Auto-Clearance V2
        </p>
        <p className="mt-1 text-xs text-slate-500">
          NYSC Monthly Clearance System
        </p>
      </div>
    </aside>
  );
}
