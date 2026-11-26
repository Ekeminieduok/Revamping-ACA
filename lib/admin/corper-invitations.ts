
import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { getSuperAdminPPA } from "@/lib/admin/get-super-admin-ppa";
import type {
  CorperInvitationInput,
} from "@/lib/validations/corper-invitation";

export async function inviteCorper(
  superAdminId: string,
  input: CorperInvitationInput
) {
  const admin = createAdminClient();

  // 1. Resolve the Super Admin's assigned PPA.
  const ppa = await getSuperAdminPPA(superAdminId);

  if (!ppa || !ppa.is_active) {
    throw new Error("NO_ACTIVE_PPA");
  }

  // 2. Validate the deployment state.
  if (
    input.stateCode.toUpperCase() !==
    ppa.state_code.toUpperCase()
  ) {
    throw new Error("STATE_CODE_MISMATCH");
  }

  // 3. Verify that the unit belongs to the PPA.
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

  // 4. Check for an existing NYSC call-up number.
  const { data: existingCorper, error: lookupError } =
    await admin
      .from("profiles")
      .select("id")
      .eq("nysc_callup_number", input.nyscCallupNumber)
      .maybeSingle();

  if (lookupError) {
    throw new Error("CORPER_LOOKUP_FAILED");
  }

  if (existingCorper) {
    throw new Error("CALLUP_NUMBER_ALREADY_EXISTS");
  }

  // 5. Generate the invitation.
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ??
    "http://localhost:3000";

  const { data: invitation, error: inviteError } =
    await admin.auth.admin.generateLink({
      type: "invite",
      email: input.email,
      options: {
        redirectTo: new URL(
          "/auth/confirm",
          appUrl
        ).toString(),
      },
    });

  if (inviteError || !invitation?.user) {
    throw new Error("INVITATION_FAILED");
  }

  const userId = invitation.user.id;

  let profileCreated = false;
  let membershipCreated = false;

  try {
    // 6. Create the Corps Member profile.
    const { error: profileError } = await admin
      .from("profiles")
      .insert({
        id: userId,
        full_name: input.fullName,
        role: "CORPER",
        state_code: input.stateCode,
        nysc_callup_number: input.nyscCallupNumber,
        is_active: true,
      });

    if (profileError) {
      if (profileError.code === "23505") {
        throw new Error("PROFILE_ALREADY_EXISTS");
      }

      throw new Error("PROFILE_CREATION_FAILED");
    }

    profileCreated = true;

    // 7. Create the Corps Member's PPA membership.
    const { error: membershipError } = await admin
      .from("ppa_memberships")
      .insert({
        user_id: userId,
        ppa_id: ppa.id,
        unit_id: unit.id,
      });

    if (membershipError) {
      if (membershipError.code === "23505") {
        throw new Error("MEMBERSHIP_ALREADY_EXISTS");
      }

      throw new Error("MEMBERSHIP_CREATION_FAILED");
    }

    membershipCreated = true;

    // 8. Construct the corrected invitation URL.
    const hashedToken =
      invitation.properties?.hashed_token;

    const invitationUrl =
      process.env.NODE_ENV === "development" &&
      hashedToken
        ? (() => {
            const url = new URL(
              "/auth/confirm",
              appUrl
            );

            url.searchParams.set(
              "token_hash",
              hashedToken
            );
            url.searchParams.set("type", "invite");

            return url.toString();
          })()
        : null;

    return {
      userId,
      fullName: input.fullName,
      email: input.email,
      nyscCallupNumber: input.nyscCallupNumber,
      ppa: {
        id: ppa.id,
        name: ppa.name,
      },
      unit: {
        id: unit.id,
        name: unit.name,
      },
      invitationUrl,
    };
  } catch (error) {
    // 9. Best-effort cleanup of newly created records.
    if (membershipCreated) {
      const { error: cleanupError } = await admin
        .from("ppa_memberships")
        .delete()
        .eq("user_id", userId)
        .eq("ppa_id", ppa.id)
        .eq("unit_id", unit.id);

      if (cleanupError) {
        console.error(
          "Membership cleanup failed:",
          cleanupError
        );
      }
    }

    if (profileCreated) {
      const { error: cleanupError } = await admin
        .from("profiles")
        .delete()
        .eq("id", userId);

      if (cleanupError) {
        console.error(
          "Profile cleanup failed:",
          cleanupError
        );
      }
    }

    // Never delete the Auth identity automatically.
    throw error;
  }
}
