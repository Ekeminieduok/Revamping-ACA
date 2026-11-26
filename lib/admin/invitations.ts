
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { InviteSuperAdminInput } from "@/lib/validations/invitation";

export async function inviteSuperAdmin(
  input: InviteSuperAdminInput
) {
  const admin = createAdminClient();

  const { data: ppa, error: ppaError } = await admin
    .from("ppas")
    .select("id")
    .eq("id", input.ppaId)
    .eq("is_active", true)
    .single();

  if (ppaError || !ppa) {
    throw new Error("PPA not found or inactive");
  }

  const { data, error: inviteError } =
    await admin.auth.admin.generateLink({
      type: "invite",
      email: input.email,
      options: {
        data: { full_name: input.fullName },
      },
    });

  if (inviteError || !data?.user) {
    throw new Error(
      inviteError?.message ?? "Unable to create invitation"
    );
  }

  const userId = data.user.id;
  let profileCreated = false;

  try {
    const { error: profileError } = await admin
      .from("profiles")
      .insert({
        id: userId,
        full_name: input.fullName,
        role: "SUPER_ADMIN",
        is_active: true,
      });

    if (profileError) throw profileError;

    profileCreated = true;

    const { error: assignmentError } = await admin
      .from("ppa_admin_assignments")
      .insert({
        super_admin_id: userId,
        ppa_id: input.ppaId,
      });

    if (assignmentError) throw assignmentError;
  } catch (error) {
    if (profileCreated) {
      await admin
        .from("profiles")
        .delete()
        .eq("id", userId);
    }

    // This is safe only if this operation created the Auth user.
    // We must not delete an existing user whose email was reused.
    // For that reason, we will NOT automatically delete the Auth
    // identity here until we can establish ownership reliably.

    throw error;
  }

  const tokenHash = data.properties.hashed_token;

  if (!tokenHash) {
    throw new Error("Invitation token missing");
  }

  const url = new URL(
    "/auth/confirm",
    process.env.NEXT_PUBLIC_APP_URL ??
      "http://localhost:3000"
  );

  url.searchParams.set("token_hash", tokenHash);
  url.searchParams.set("type", "invite");

  return {
    userId,
    invitationUrl: url.toString(),
  };
}
