
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/get-current-user";
import InviteSuperAdmin from "@/components/admin/invite-super-admin";

export const instant = false;

export default async function GlobalAdminPage() {
  await connection();

  // Verify the currently authenticated user.
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Only Global Admins can access this dashboard.
  if (user.role !== "GLOBAL_ADMIN") {
    redirect("/unauthorized");
  }

  const supabase = await createClient();

  // Fetch active PPAs from Supabase.
  const { data: ppas, error } = await supabase
    .from("ppas")
    .select("id, name")
    .eq("is_active", true)
    .order("name", { ascending: true });

  if (error) {
    console.error("Failed to fetch PPAs:", error.message);
  }

  const activePPAs = ppas ?? [];

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl">
        {/* Dashboard header */}
        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            NYSC Clearance Management
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Global Admin Dashboard
          </h1>

          <p className="mt-2 text-slate-600">
            Welcome back, {user.fullName}.
          </p>
        </header>

        {/* Overview */}
        <section className="mb-8">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            System Overview
          </h2>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Active PPAs
              </p>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                {error ? "—" : activePPAs.length}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Super Admins
              </p>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                —
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Statistics coming soon
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-sm text-slate-500">
                Total Corps Members
              </p>

              <p className="mt-3 text-3xl font-bold text-slate-900">
                —
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Statistics coming soon
              </p>
            </div>
          </div>
        </section>

        {/* Administration */}
        <section className="grid gap-6 lg:grid-cols-2">
          <InviteSuperAdmin ppas={activePPAs} />

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">
              Registered PPAs
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Organizations currently available in the system.
            </p>

            {error ? (
              <p className="mt-6 text-sm text-red-600">
                Unable to load PPAs. Please try again.
              </p>
            ) : activePPAs.length === 0 ? (
              <p className="mt-6 text-sm text-slate-500">
                No active PPAs found.
              </p>
            ) : (
              <div className="mt-6 space-y-3">
                {activePPAs.map((ppa) => (
                  <div
                    key={ppa.id}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <p className="font-medium text-slate-900">
                      {ppa.name}
                    </p>

                    <p className="mt-1 text-xs text-green-700">
                      Active
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
