
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { inviteCorper } from "@/lib/admin/corper-invitations";
import {
  corperInvitationSchema,
} from "@/lib/validations/corper-invitation";

export async function POST(request: Request) {
  // 1. Authenticate.
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "UNAUTHENTICATED" },
      { status: 401 }
    );
  }

  // 2. Authorize Super Admin access.
  if (user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "FORBIDDEN" },
      { status: 403 }
    );
  }

  // Manual invitation links are for development only.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "INVITATIONS_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  // 3. Parse the request.
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON" },
      { status: 400 }
    );
  }

  // 4. Validate the request.
  const parsed = corperInvitationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  // 5. Create the invitation.
  try {
    const result = await inviteCorper(
      user.id,
      parsed.data
    );

    return NextResponse.json(
      {
        message: "Corps Member invitation created",
        corper: {
          id: result.userId,
          fullName: result.fullName,
          email: result.email,
          nyscCallupNumber: result.nyscCallupNumber,
          ppa: result.ppa,
          unit: result.unit,
        },
        invitationUrl: result.invitationUrl,
      },
      {
        status: 201,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    const code =
      error instanceof Error
        ? error.message
        : "UNKNOWN_ERROR";

    const errorStatuses: Record<string, number> = {
      NO_ACTIVE_PPA: 403,
      INVALID_UNIT: 400,
      STATE_CODE_MISMATCH: 400,
      CALLUP_NUMBER_ALREADY_EXISTS: 409,
      PROFILE_ALREADY_EXISTS: 409,
      MEMBERSHIP_ALREADY_EXISTS: 409,
    };

    const status = errorStatuses[code] ?? 500;

    if (status === 500) {
      console.error("Corps Member invitation failed:", error);
    }

    return NextResponse.json(
      {
        error:
          status === 500
            ? "INVITATION_FAILED"
            : code,
      },
      { status }
    );
  }
}
