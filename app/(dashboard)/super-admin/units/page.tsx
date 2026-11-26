
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { listUnitsForSuperAdmin } from "@/lib/admin/units";
import CreateUnitDialog from "@/components/units/create-unit-dialog";

export const instant = false;

export default async function UnitsPage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "SUPER_ADMIN") {
    redirect("/");
  }

  const units = await listUnitsForSuperAdmin(user.id);

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Unit Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Create and manage departments within your PPA.
          </p>
        </div>

        <CreateUnitDialog />
      </div>

      {/* Statistics */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-500">
          Total Registered Units
        </p>

        <p className="mt-3 text-3xl font-bold text-blue-700">
          {units.length}
        </p>

        <p className="mt-2 text-xs text-slate-400">
          Departments registered under your PPA
        </p>
      </div>

      {/* Units table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Registered Units
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            All departments currently registered under your PPA.
          </p>
        </div>

        {units.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-blue-700">
              +
            </div>

            <h3 className="mt-5 text-base font-semibold text-slate-900">
              No units created yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
              Create your first unit to begin organizing
              Unit Heads and Corps Members.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-6 py-4 font-semibold">
                    Unit Name
                  </th>

                  <th scope="col" className="px-6 py-4 font-semibold">
                    Date Created
                  </th>

                  <th scope="col" className="px-6 py-4 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {units.map((unit) => (
                  <tr
                    key={unit.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4 font-medium text-slate-900">
                      {unit.name}
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {new Date(
                        unit.created_at
                      ).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                      })}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                        Registered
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
