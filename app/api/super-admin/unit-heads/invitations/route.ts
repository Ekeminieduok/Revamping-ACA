
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { inviteUnitHead } from "@/lib/admin/unit-head-invitations";
import {
  unitHeadInvitationSchema,
} from "@/lib/validations/unit-head-invitation";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "UNAUTHENTICATED" },
      { status: 401 }
    );
  }

  if (user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "FORBIDDEN" },
      { status: 403 }
    );
  }

  // Manual invitation links are for local development only.
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "INVITATIONS_NOT_CONFIGURED" },
      { status: 503 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "INVALID_JSON" },
      { status: 400 }
    );
  }

  const parsed = unitHeadInvitationSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "VALIDATION_ERROR",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const result = await inviteUnitHead(
      user.id,
      parsed.data
    );

    return NextResponse.json(
      {
        message: "Unit Head invitation created",
        unitHead: {
          id: result.userId,
          fullName: result.fullName,
          email: result.email,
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
    const message =
      error instanceof Error
        ? error.message
        : "UNKNOWN_ERROR";

    const statusByError: Record<string, number> = {
      NO_ACTIVE_PPA: 403,
      INVALID_UNIT: 400,
      UNIT_ALREADY_ASSIGNED: 409,
      USER_ALREADY_REGISTERED: 409,
    };

    const status = statusByError[message] ?? 500;

    if (status === 500) {
      console.error("Unit Head invitation failed:", error);
    }

    return NextResponse.json(
      {
        error:
          status === 500
            ? "INVITATION_FAILED"
            : message,
      },
      { status }
    );
  }
}
