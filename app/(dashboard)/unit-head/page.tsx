
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

export default async function UnitHeadDashboard() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "UNIT_HEAD") {
    redirect("/");
  }

  const admin = createAdminClient();

  const { data: assignment, error: assignmentError } =
    await admin
      .from("unit_head_assignments")
      .select("unit_id, assigned_at")
      .eq("unit_head_id", user.id)
      .is("ended_at", null)
      .maybeSingle();

  if (assignmentError) {
    throw new Error("Failed to load Unit Head assignment.");
  }

  if (!assignment) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <h1 className="text-xl font-semibold text-slate-900">
          No Unit Assigned
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Contact your Super Admin to request a unit assignment.
        </p>
      </div>
    );
  }

  const { data: unit, error: unitError } = await admin
    .from("units")
    .select("id, name, ppa_id")
    .eq("id", assignment.unit_id)
    .single();

  if (unitError || !unit) {
    throw new Error("Failed to load assigned unit.");
  }

  const { data: ppa, error: ppaError } = await admin
    .from("ppas")
    .select("name")
    .eq("id", unit.ppa_id)
    .single();

  if (ppaError || !ppa) {
    throw new Error("Failed to load assigned PPA.");
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm font-medium text-blue-700">
          Unit Head Dashboard
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Welcome, {user.fullName}
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Manage Corps Members and review clearance
          requests assigned to your department.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">
            Assigned Unit
          </p>

          <p className="mt-3 text-xl font-semibold text-slate-900">
            {unit.name}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">
            Primary Place of Assignment
          </p>

          <p className="mt-3 text-xl font-semibold text-slate-900">
            {ppa.name}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50 p-6">
        <h2 className="font-semibold text-blue-900">
          Clearance Management
        </h2>

        <p className="mt-2 text-sm text-blue-700">
          Your Corps Member directory and clearance
          review tools will appear here as we implement
          the next modules.
        </p>
      </div>
    </div>
  );
}
