
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getSuperAdminPPA } from "@/lib/admin/get-super-admin-ppa";

export async function createUnitForSuperAdmin(
  userId: string,
  name: string
) {
  const ppa = await getSuperAdminPPA(userId);

  if (!ppa || !ppa.is_active) {
    throw new Error("NO_ACTIVE_PPA");
  }

  const admin = createAdminClient();

  const { data, error } = await admin
    .from("units")
    .insert({
      ppa_id: ppa.id,
      name: name.trim(),
    })
    .select("id, ppa_id, name, created_at")
    .single();

  if (error) {
    if (error.code === "23505") {
      throw new Error("UNIT_ALREADY_EXISTS");
    }

    throw new Error("UNIT_CREATION_FAILED");
  }

  return data;
}

export async function listUnitsForSuperAdmin(
  userId: string
) {
  const ppa = await getSuperAdminPPA(userId);

  if (!ppa || !ppa.is_active) {
    throw new Error("NO_ACTIVE_PPA");
  }

  const admin = createAdminClient();

  const { data, error } = await admin
    .from("units")
    .select("id, name, created_at, updated_at")
    .eq("ppa_id", ppa.id)
    .order("name", { ascending: true });

  if (error) {
    throw new Error("UNITS_FETCH_FAILED");
  }

  return data;
}
