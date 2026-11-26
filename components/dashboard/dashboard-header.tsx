
"use client";

import { ListIcon, BellIcon } from "@phosphor-icons/react";

type Props = {
  fullName: string;
  role: string;
  onMenuClick: () => void;
};

export default function DashboardHeader({
  fullName,
  role,
  onMenuClick,
}: Props) {
  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase();

  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
      <div className="flex items-center gap-4">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <ListIcon size={24} />
        </button>

        <div>
          <p className="text-sm font-semibold text-slate-900">
            Dashboard
          </p>
          <p className="text-xs text-slate-500">
            Manage your clearance workspace
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span
          aria-label="Notifications coming soon"
          className="hidden rounded-lg p-2 text-slate-400 sm:block"
        >
          <BellIcon size={22} />
        </span>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-900">
              {fullName}
            </p>
            <p className="text-xs capitalize text-slate-500">
              {role.replaceAll("_", " ").toLowerCase()}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
