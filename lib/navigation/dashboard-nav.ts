
import type { AppRole } from "@/lib/auth/permissions";

export type NavigationItem = {
  label: string;
  href: string;
  icon:
    | "dashboard"
    | "building"
    | "users"
    | "user-check"
    | "clipboard"
    | "history"
    | "file";
};

export const dashboardNavigation: Record<
  AppRole,
  NavigationItem[]
> = {
  GLOBAL_ADMIN: [
    { label: "Overview", href: "/global-admin", icon: "dashboard" },
    { label: "PPAs", href: "/global-admin/ppas", icon: "building" },
    { label: "Super Admins", href: "/global-admin/super-admins", icon: "users" },
  ],

  SUPER_ADMIN: [
    { label: "Overview", href: "/super-admin", icon: "dashboard" },
    { label: "Units", href: "/super-admin/units", icon: "building" },
    { label: "Unit Heads", href: "/super-admin/unit-heads", icon: "user-check" },
    { label: "Corps Members", href: "/super-admin/corps-members", icon: "users" },
    { label: "Clearances", href: "/super-admin/clearances", icon: "clipboard" },
    { label: "History", href: "/super-admin/history", icon: "history" },
  ],

  UNIT_HEAD: [
    { label: "Overview", href: "/unit-head", icon: "dashboard" },
    { label: "Corps Members", href: "/unit-head/corps-members", icon: "users" },
    { label: "Clearance Requests", href: "/unit-head/clearances", icon: "clipboard" },
    { label: "Review History", href: "/unit-head/history", icon: "history" },
  ],

  CORPER: [
    { label: "Overview", href: "/corper", icon: "dashboard" },
    { label: "Request Clearance", href: "/corper/request", icon: "clipboard" },
    { label: "Request History", href: "/corper/history", icon: "history" },
    { label: "Documents", href: "/corper/documents", icon: "file" },
  ],
};
