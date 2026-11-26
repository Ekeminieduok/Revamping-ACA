
import { connection } from "next/server";
import { redirect } from "next/navigation";

import {
  BuildingsIcon,
  IdentificationCardIcon,
  UsersThreeIcon,
  CalendarCheckIcon,
  CheckCircleIcon,
  ClockCountdownIcon,
} from "@phosphor-icons/react/dist/ssr";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { createAdminClient } from "@/lib/supabase/admin";

export const instant = false;

export default async function CorperDashboardPage() {
  await connection();

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "CORPER") {
    redirect("/");
  }

  const admin = createAdminClient();

  // 1. Fetch the Corps Member's profile.
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select(
      "full_name, state_code, nysc_callup_number, is_active"
    )
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("Unable to load Corps Member profile.");
  }

  // 2. Fetch the active PPA membership.
  const { data: membership, error: membershipError } =
    await admin
      .from("ppa_memberships")
      .select("ppa_id, unit_id, started_at")
      .eq("user_id", user.id)
      .is("ended_at", null)
      .maybeSingle();

  if (membershipError) {
    throw new Error("Unable to load PPA membership.");
  }

  // 3. Fetch the PPA and department details.
  let ppaName = "Not assigned";
  let unitName = "Not assigned";

  if (membership) {
    const { data: ppa, error: ppaError } = await admin
      .from("ppas")
      .select("name")
      .eq("id", membership.ppa_id)
      .single();

    if (ppaError) {
      throw new Error("Unable to load assigned PPA.");
    }

    ppaName = ppa.name;

    if (membership.unit_id) {
      const { data: unit, error: unitError } = await admin
        .from("units")
        .select("name")
        .eq("id", membership.unit_id)
        .eq("ppa_id", membership.ppa_id)
        .single();

      if (unitError) {
        throw new Error("Unable to load assigned department.");
      }

      unitName = unit.name;
    }
  }

  const cards = [
    {
      label: "Assigned PPA",
      value: ppaName,
      icon: BuildingsIcon,
    },
    {
      label: "Department",
      value: unitName,
      icon: UsersThreeIcon,
    },
    {
      label: "State Code",
      value: profile.state_code ?? "—",
      icon: IdentificationCardIcon,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-500 p-6 text-white sm:p-8">
        <p className="text-sm font-medium text-blue-100">
          Corps Member Dashboard
        </p>

        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
          Welcome, {profile.full_name.split(" ")[0]}!
        </h1>

        <p className="mt-3 max-w-xl text-sm leading-relaxed text-blue-100">
          Manage your NYSC monthly clearance activities,
          track your requests, and stay connected with
          your assigned department.
        </p>
      </div>

      {/* Profile overview */}
      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {card.label}
                </p>

                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Icon size={22} weight="duotone" />
                </div>
              </div>

              <p className="mt-4 break-words text-lg font-bold text-slate-900">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Identification and clearance overview */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <IdentificationCardIcon
              size={24}
              className="text-blue-600"
            />

            <h2 className="text-lg font-bold text-slate-900">
              NYSC Information
            </h2>
          </div>

          <dl className="mt-6 space-y-5">
            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Full Name
              </dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {profile.full_name}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Call-Up Number
              </dt>
              <dd className="mt-1 font-semibold text-slate-900">
                {profile.nysc_callup_number ?? "Not provided"}
              </dd>
            </div>

            <div>
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Account Status
              </dt>
              <dd className="mt-1">
                <span
                  className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                    profile.is_active
                      ? "bg-blue-50 text-blue-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  <CheckCircleIcon size={14} />
                  {profile.is_active ? "Active" : "Inactive"}
                </span>
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <CalendarCheckIcon
              size={24}
              className="text-blue-600"
            />

            <h2 className="text-lg font-bold text-slate-900">
              Monthly Clearance
            </h2>
          </div>

          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
            <div className="flex items-center gap-3 text-blue-700">
              <ClockCountdownIcon size={24} />

              <p className="font-semibold">
                Clearance Module Coming Soon
              </p>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              You'll soon be able to submit monthly
              clearance requests, track approval
              progress, and download approved
              clearance documents here.
            </p>
          </div>

          <button
            type="button"
            disabled
            className="mt-5 w-full cursor-not-allowed rounded-xl bg-slate-100 px-4 py-3 text-sm font-semibold text-slate-400"
          >
            Submit Clearance Request
          </button>
        </section>
      </div>
    </div>
  );
}
