
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getSuperAdminPPA } from "@/lib/admin/get-super-admin-ppa";
import { createAdminClient } from "@/lib/supabase/admin";

import InviteUnitHeadDialog from "@/components/unit-heads/invite-unit-head-dialog";

export const instant = false;

export default async function UnitHeadsPage() {
  await connection();

  // 1. Authenticate and authorize the user.
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "SUPER_ADMIN") {
    redirect("/");
  }

  // 2. Get the Super Admin's assigned PPA.
  const ppa = await getSuperAdminPPA(user.id);

  if (!ppa || !ppa.is_active) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">
          No Active PPA
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Contact your Global Admin for an active PPA
          assignment.
        </p>
      </div>
    );
  }

  const admin = createAdminClient();

  // 3. Fetch units belonging to this PPA.
  const { data: units, error: unitsError } = await admin
    .from("units")
    .select("id, name")
    .eq("ppa_id", ppa.id)
    .order("name", { ascending: true });

  if (unitsError) {
    console.error("Failed to fetch units:", unitsError);
    throw new Error("Failed to load PPA units.");
  }

  const ppaUnits = units ?? [];

  // 4. Fetch active Unit Head assignments.
  // Skip the query entirely when the PPA has no units.
  const unitIds = ppaUnits.map((unit) => unit.id);

  const {
    data: assignments,
    error: assignmentsError,
  } = unitIds.length > 0
    ? await admin
        .from("unit_head_assignments")
        .select(
          "id, unit_id, unit_head_id, assigned_at"
        )
        .in("unit_id", unitIds)
        .is("ended_at", null)
    : {
        data: [] as {
          id: string;
          unit_id: string;
          unit_head_id: string;
          assigned_at: string;
        }[],
        error: null,
      };

  if (assignmentsError) {
    console.error(
      "Failed to fetch Unit Head assignments:",
      assignmentsError
    );

    throw new Error(
      "Failed to load Unit Head assignments."
    );
  }

  const activeAssignments = assignments ?? [];

  // 5. Fetch the profiles of assigned Unit Heads.
  const profileIds = [
    ...new Set(
      activeAssignments.map(
        (assignment) => assignment.unit_head_id
      )
    ),
  ];

  const {
    data: profiles,
    error: profilesError,
  } = profileIds.length > 0
    ? await admin
        .from("profiles")
        .select("id, full_name, is_active")
        .in("id", profileIds)
    : {
        data: [] as {
          id: string;
          full_name: string;
          is_active: boolean;
        }[],
        error: null,
      };

  if (profilesError) {
    console.error(
      "Failed to fetch Unit Head profiles:",
      profilesError
    );

    throw new Error(
      "Failed to load Unit Head profiles."
    );
  }

  // 6. Build lookup maps for efficient data matching.
  const unitMap = new Map(
    ppaUnits.map((unit) => [
      unit.id,
      unit.name,
    ])
  );

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [
      profile.id,
      profile,
    ])
  );

  // 7. Combine assignments, units, and profiles.
  const unitHeads = activeAssignments.map(
    (assignment) => {
      const profile = profileMap.get(
        assignment.unit_head_id
      );

      return {
        id: assignment.id,
        name: profile?.full_name ?? "Unknown User",
        unitName:
          unitMap.get(assignment.unit_id) ??
          "Unknown Unit",
        isActive: profile?.is_active ?? false,
        assignedAt: assignment.assigned_at,
      };
    }
  );

  // 8. Calculate dashboard statistics.
  const totalUnitHeads = unitHeads.length;

  const activeUnitHeads = unitHeads.filter(
    (head) => head.isActive
  ).length;

  const unassignedUnits =
    ppaUnits.length - activeAssignments.length;

  // 9. Render the Unit Head Management interface.
  return (
    <div className="space-y-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Unit Head Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Invite and manage Unit Heads within{" "}
            <span className="font-medium text-slate-700">
              {ppa.name}
            </span>
            .
          </p>
        </div>

        <InviteUnitHeadDialog units={ppaUnits} />
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Unit Heads
          </p>

          <p className="mt-3 text-3xl font-bold text-blue-700">
            {totalUnitHeads}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Unit Heads
          </p>

          <p className="mt-3 text-3xl font-bold text-blue-700">
            {activeUnitHeads}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Unassigned Units
          </p>

          <p className="mt-3 text-3xl font-bold text-blue-700">
            {unassignedUnits}
          </p>
        </div>
      </div>

      {/* Unit Head directory */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Registered Unit Heads
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Current Unit Head assignments within your PPA.
          </p>
        </div>

        {unitHeads.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <span className="text-2xl font-bold">
                +
              </span>
            </div>

            <h3 className="mt-5 text-base font-semibold text-slate-900">
              No Unit Heads assigned yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Invite your first Unit Head to begin
              managing departmental clearance reviews.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-4 font-semibold"
                  >
                    Name
                  </th>

                  <th
                    scope="col"
                    className="px-6 py-4 font-semibold"
                  >
                    Assigned Unit
                  </th>

                  <th
                    scope="col"
                    className="px-6 py-4 font-semibold"
                  >
                    Assigned Date
                  </th>

                  <th
                    scope="col"
                    className="px-6 py-4 font-semibold"
                  >
                    Account Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {unitHeads.map((head) => (
                  <tr
                    key={head.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {head.name}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {head.unitName}
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {new Date(
                        head.assignedAt
                      ).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          head.isActive
                            ? "bg-blue-50 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {head.isActive
                          ? "Active"
                          : "Inactive"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
