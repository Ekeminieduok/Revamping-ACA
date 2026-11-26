
import { connection } from "next/server";
import { redirect } from "next/navigation";

import {
  UsersThreeIcon,
  UserCheckIcon,
  BuildingsIcon,
  IdentificationCardIcon,
} from "@phosphor-icons/react/dist/ssr";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { getSuperAdminPPA } from "@/lib/admin/get-super-admin-ppa";
import { createAdminClient } from "@/lib/supabase/admin";
import { InviteCorperDialog } from "@/components/corpers/invite-corper-dialog";

export const instant = false;

type Unit = {
  id: string;
  name: string;
};

type Membership = {
  user_id: string;
  unit_id: string | null;
  started_at: string;
};

type CorperProfile = {
  id: string;
  full_name: string;
  nysc_callup_number: string | null;
  state_code: string | null;
  is_active: boolean;
};

export default async function CorpersPage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "SUPER_ADMIN") {
    redirect("/");
  }

  const ppa = await getSuperAdminPPA(user.id);

  if (!ppa || !ppa.is_active) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8">
        <h1 className="text-xl font-bold text-slate-900">
          No Active PPA
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          You need an active PPA assignment before you
          can manage Corps Members.
        </p>
      </div>
    );
  }

  const admin = createAdminClient();

  const [
    { data: unitsData, error: unitsError },
    { data: membershipsData, error: membershipsError },
  ] = await Promise.all([
    admin
      .from("units")
      .select("id, name")
      .eq("ppa_id", ppa.id)
      .order("name"),

    admin
      .from("ppa_memberships")
      .select("user_id, unit_id, started_at")
      .eq("ppa_id", ppa.id)
      .is("ended_at", null)
      .order("started_at", { ascending: false }),
  ]);

  if (unitsError || membershipsError) {
    throw new Error(
      "Unable to load Corps Member management data."
    );
  }

  const units = (unitsData ?? []) as Unit[];
  const memberships =
    (membershipsData ?? []) as Membership[];

  const memberIds = memberships.map(
    (membership) => membership.user_id
  );

  let profiles: CorperProfile[] = [];

  if (memberIds.length > 0) {
    const { data, error } = await admin
      .from("profiles")
      .select(
        "id, full_name, nysc_callup_number, state_code, is_active"
      )
      .eq("role", "CORPER")
      .in("id", memberIds);

    if (error) {
      throw new Error(
        "Unable to retrieve Corps Member profiles."
      );
    }

    profiles = (data ?? []) as CorperProfile[];
  }

  const profileMap = new Map(
    profiles.map((profile) => [profile.id, profile])
  );

  const unitMap = new Map(
    units.map((unit) => [unit.id, unit.name])
  );

  const members = memberships
    .map((membership) => {
      const profile = profileMap.get(
        membership.user_id
      );

      if (!profile) return null;

      return {
        ...profile,
        unitName: membership.unit_id
          ? unitMap.get(membership.unit_id) ??
            "Unknown department"
          : "Unassigned",
        startedAt: membership.started_at,
      };
    })
    .filter((member) => member !== null);

  const totalMembers = members.length;

  const activeMembers = members.filter(
    (member) => member.is_active
  ).length;

  const stats = [
    {
      label: "Total Corps Members",
      value: totalMembers,
      icon: UsersThreeIcon,
    },
    {
      label: "Active Accounts",
      value: activeMembers,
      icon: UserCheckIcon,
    },
    {
      label: "Departments",
      value: units.length,
      icon: BuildingsIcon,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-blue-600">
            Super Admin / Corps Members
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Corps Members
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage Corps Members registered under{" "}
            <span className="font-semibold text-slate-700">
              {ppa.name}
            </span>
            .
          </p>
        </div>

        <InviteCorperDialog
          units={units}
          stateCode={ppa.state_code}
        />
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Icon size={22} weight="duotone" />
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold text-slate-900">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Directory */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
          <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
            <IdentificationCardIcon size={22} />
          </div>

          <div>
            <h2 className="font-bold text-slate-900">
              Corps Member Directory
            </h2>

            <p className="text-xs text-slate-500">
              Current PPA memberships and account status
            </p>
          </div>
        </div>

        {members.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="mb-4 rounded-2xl bg-blue-50 p-4 text-blue-600">
              <UsersThreeIcon size={32} />
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
              No Corps Members Yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Invite your first Corps Member to begin
              managing departmental assignments and
              clearance requests.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">
                    Corps Member
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    NYSC Call-Up Number
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    Department
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    State
                  </th>
                  <th className="px-6 py-4 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {members.map((member) => (
                  <tr
                    key={member.id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {member.full_name
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <span className="font-semibold text-slate-900">
                          {member.full_name}
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-600">
                      {member.nysc_callup_number ?? "—"}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {member.unitName}
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      {member.state_code ?? "—"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                          member.is_active
                            ? "bg-blue-50 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {member.is_active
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
