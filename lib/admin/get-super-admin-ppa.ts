
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function getSuperAdminPPA(userId: string) {
  const admin = createAdminClient();

  const { data: assignment, error } = await admin
    .from("ppa_admin_assignments")
    .select("ppa_id, assigned_at")
    .eq("super_admin_id", userId)
    .is("ended_at", null)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!assignment) {
    return null;
  }

  const { data: ppa, error: ppaError } = await admin
    .from("ppas")
    .select("id, name, address, state_code, is_active")
    .eq("id", assignment.ppa_id)
    .single();

  if (ppaError) {
    throw new Error(ppaError.message);
  }

  return ppa;
}
