
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getSuperAdminPPA } from "@/lib/admin/get-super-admin-ppa";
import type {
  UnitHeadInvitationInput,
} from "@/lib/validations/unit-head-invitation";

export async function inviteUnitHead(
  superAdminId: string,
  input: UnitHeadInvitationInput
) {
  const admin = createAdminClient();

  // 1. Get the Super Admin's assigned PPA.
  const ppa = await getSuperAdminPPA(superAdminId);

  if (!ppa || !ppa.is_active) {
    throw new Error("NO_ACTIVE_PPA");
  }

  // 2. Verify that the selected unit belongs to this PPA.
  const { data: unit, error: unitError } = await admin
    .from("units")
    .select("id, name, ppa_id")
    .eq("id", input.unitId)
    .eq("ppa_id", ppa.id)
    .maybeSingle();

  if (unitError) {
    throw new Error("UNIT_LOOKUP_FAILED");
  }

  if (!unit) {
    throw new Error("INVALID_UNIT");
  }

  // 3. Check whether the unit already has an active Unit Head.
  const {
    data: existingAssignment,
    error: assignmentError,
  } = await admin
    .from("unit_head_assignments")
    .select("id")
    .eq("unit_id", unit.id)
    .is("ended_at", null)
    .maybeSingle();

  if (assignmentError) {
    throw new Error("ASSIGNMENT_LOOKUP_FAILED");
  }

  if (existingAssignment) {
    throw new Error("UNIT_ALREADY_ASSIGNED");
  }

  // 4. Generate the Supabase invitation.
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";

  const redirectTo = new URL(
    "/auth/confirm",
    appUrl
  ).toString();

  const { data: invitation, error: inviteError } =
    await admin.auth.admin.generateLink({
      type: "invite",
      email: input.email,
      options: {
        redirectTo,
      },
    });

  if (inviteError || !invitation.user) {
    throw new Error("INVITATION_FAILED");
  }

  const userId = invitation.user.id;

  // Track changes made during this operation.
  let profileCreated = false;
  let assignmentCreated = false;

  try {
    // 5. Create the Unit Head profile.
    const { error: profileError } = await admin
      .from("profiles")
      .insert({
        id: userId,
        full_name: input.fullName,
        role: "UNIT_HEAD",
        is_active: true,
      });

    if (profileError) {
      if (profileError.code === "23505") {
        throw new Error("USER_ALREADY_REGISTERED");
      }

      throw new Error("PROFILE_CREATION_FAILED");
    }

    profileCreated = true;

    // 6. Assign the Unit Head to the selected unit.
    const { error: assignmentInsertError } = await admin
      .from("unit_head_assignments")
      .insert({
        unit_head_id: userId,
        unit_id: unit.id,
      });

    if (assignmentInsertError) {
      if (assignmentInsertError.code === "23505") {
        throw new Error("UNIT_ALREADY_ASSIGNED");
      }

      throw new Error("ASSIGNMENT_CREATION_FAILED");
    }

    assignmentCreated = true;

    // 7. Return the invitation result.
    return {
      userId,
      fullName: input.fullName,
      email: input.email,

      unit: {
        id: unit.id,
        name: unit.name,
      },

      // Only expose this URL to the development API.
      
invitationUrl:
  process.env.NODE_ENV === "development" &&
  invitation.properties?.hashed_token
    ? new URL(
        `/auth/confirm?token_hash=${encodeURIComponent(
          invitation.properties.hashed_token
        )}&type=invite`,
        process.env.NEXT_PUBLIC_APP_URL ??
          "http://localhost:3000"
      ).toString()
    : null,

    };
  } catch (error) {
    // 8. Clean up the assignment if this operation created it.
    if (assignmentCreated) {
      const { error: cleanupAssignmentError } =
        await admin
          .from("unit_head_assignments")
          .delete()
          .eq("unit_head_id", userId)
          .eq("unit_id", unit.id);

      if (cleanupAssignmentError) {
        console.error(
          "Unit Head assignment cleanup failed:",
          cleanupAssignmentError
        );
      }
    }

    // 9. Remove the profile only if we created it.
    if (profileCreated) {
      const { error: cleanupProfileError } =
        await admin
          .from("profiles")
          .delete()
          .eq("id", userId);

      if (cleanupProfileError) {
        console.error(
          "Unit Head profile cleanup failed:",
          cleanupProfileError
        );
      }
    }

    // Do not delete the Auth identity automatically.
    // It may belong to an existing user.
    throw error;
  }
}
