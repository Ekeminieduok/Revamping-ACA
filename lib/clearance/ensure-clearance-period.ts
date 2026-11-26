
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getClearanceWindow } from "@/lib/clearance/clearance-window";

export class ClearancePeriodError extends Error {
  constructor(
    public readonly code:
      | "CLEARANCE_WINDOW_CLOSED"
      | "PERIOD_LOOKUP_FAILED"
      | "PERIOD_CREATION_FAILED"
      | "PERIOD_CONFIGURATION_MISMATCH"
  ) {
    super(code);
    this.name = "ClearancePeriodError";
  }
}

export async function ensureClearancePeriod(
  ppaId: string
) {
  // Calculate the window at request time.
  const window = getClearanceWindow();

  if (!window.isOpen) {
    throw new ClearancePeriodError(
      "CLEARANCE_WINDOW_CLOSED"
    );
  }

  const admin = createAdminClient();

  const { data: period, error: lookupError } =
    await admin
      .from("clearance_periods")
      .select("id, ppa_id, period_month, opens_at, closes_at")
      .eq("ppa_id", ppaId)
      .eq("period_month", window.periodMonth)
      .maybeSingle();

  if (lookupError) {
    throw new ClearancePeriodError(
      "PERIOD_LOOKUP_FAILED"
    );
  }

  if (period) {
    // Existing periods must use the system-defined window.
    if (
      new Date(period.opens_at).getTime() !==
        new Date(window.opensAt).getTime() ||
      new Date(period.closes_at).getTime() !==
        new Date(window.closesAt).getTime()
    ) {
      throw new ClearancePeriodError(
        "PERIOD_CONFIGURATION_MISMATCH"
      );
    }

    return period;
  }

  // Insert automatically if this is the first
  // submission attempt for the PPA this month.
  const { data: created, error: insertError } =
    await admin
      .from("clearance_periods")
      .insert({
        ppa_id: ppaId,
        period_month: window.periodMonth,
        opens_at: window.opensAt,
        closes_at: window.closesAt,
      })
      .select("id, ppa_id, period_month, opens_at, closes_at")
      .single();

  if (!insertError && created) {
    return created;
  }

  // A simultaneous request may have created the
  // same period first. Retrieve that record.
  if (insertError?.code === "23505") {
    const { data: existing, error: retryError } =
      await admin
        .from("clearance_periods")
        .select("id, ppa_id, period_month, opens_at, closes_at")
        .eq("ppa_id", ppaId)
        .eq("period_month", window.periodMonth)
        .maybeSingle();

    if (retryError || !existing) {
      throw new ClearancePeriodError(
        "PERIOD_LOOKUP_FAILED"
      )
    }

    if (
      new Date(existing.opens_at).getTime() !==
        new Date(window.opensAt).getTime() ||
      new Date(existing.closes_at).getTime() !==
        new Date(window.closesAt).getTime()
    ) {
      throw new ClearancePeriodError(
        "PERIOD_CONFIGURATION_MISMATCH"
      );
    }

    return existing;
  }

  throw new ClearancePeriodError(
    "PERIOD_CREATION_FAILED"
  );
}
