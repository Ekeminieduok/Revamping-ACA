
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";

export const instant = false;

const dashboardRoutes = {
  GLOBAL_ADMIN: "/global-admin",
  SUPER_ADMIN: "/super-admin",
  UNIT_HEAD: "/unit-head",
  CORPER: "/corper",
} as const;

type DashboardRole = keyof typeof dashboardRoutes;

export default async function HomePage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Verify that the user's role exists in our route mapping.
  if (!(user.role in dashboardRoutes)) {
    redirect("/login");
  }

  // TypeScript now knows we're using a valid role.
  const role = user.role as DashboardRole;

  redirect(dashboardRoutes[role]);
}
