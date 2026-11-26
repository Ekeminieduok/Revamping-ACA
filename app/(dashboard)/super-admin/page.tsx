
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getSuperAdminPPA } from "@/lib/admin/get-super-admin-ppa";

export const instant = false;

export default async function SuperAdminDashboard() {
  await connection();

  // Verify the currently authenticated user.
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Only Super Admins can access this dashboard.
  if (user.role !== "SUPER_ADMIN") {
    redirect("/unauthorized");
  }

  // Retrieve the active PPA assignment.
  const ppa = await getSuperAdminPPA(user.id);

  if (!ppa) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            No PPA Assigned
          </h1>

          <p className="mt-3 text-slate-600">
            Your account does not currently have an active
            PPA assignment. Please contact the Global Admin.
          </p>
        </div>
      </main>
    );
  }

  if (!ppa.is_active) {
    return (
      <main className="min-h-screen bg-slate-50 px-6 py-10">
        <div className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="text-2xl font-bold text-slate-900">
            PPA Unavailable
          </h1>

          <p className="mt-3 text-slate-600">
            Your assigned PPA is currently inactive.
            Contact the Global Admin for assistance.
          </p>
        </div>
      </main>
    );
  }

  const stats = [
    {
      label: "Total Units",
      value: "—",
      description: "Departments within your PPA",
    },
    {
      label: "Unit Heads",
      value: "—",
      description: "Assigned department supervisors",
    },
    {
      label: "Corps Members",
      value: "—",
      description: "Registered corps members",
    },
    {
      label: "Pending Clearances",
      value: "—",
      description: "Awaiting final approval",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Dashboard header */}
        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            NYSC Clearance Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Super Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-600">
            Welcome back, {user.fullName}.
          </p>
        </header>

        {/* Assigned PPA */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Assigned Place of Primary Assignment
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-900">
                {ppa.name}
              </h2>

              <p className="mt-2 text-slate-600">
                {ppa.address || "Address unavailable"}
              </p>

              <p className="mt-1 text-sm text-slate-500">
                State Code: {ppa.state_code}
              </p>
            </div>

            <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
              Active PPA
            </span>
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            PPA Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <p className="text-sm text-slate-500">
                  {stat.label}
                </p>

                <p className="mt-3 text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Management modules */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">
            PPA Management
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Manage departments, Unit Heads, corps members,
            and monthly clearance operations.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              {
                title: "Unit Management",
                description: "Create and manage PPA departments.",
              },
              {
                title: "Unit Heads",
                description: "Assign supervisors to departments.",
              },
              {
                title: "Corps Members",
                description: "Manage corps member assignments.",
              },
              {
                title: "Clearance Requests",
                description: "Review monthly clearance approvals.",
              },
            ].map((module) => (
              <div
                key={module.title}
                className="rounded-xl border border-slate-200 bg-slate-50 p-5"
              >
                <h3 className="font-semibold text-slate-900">
                  {module.title}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {module.description}
                </p>

                <p className="mt-4 text-xs font-medium text-blue-700">
                  Coming soon
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
