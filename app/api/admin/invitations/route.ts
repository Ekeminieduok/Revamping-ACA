
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/get-current-user";
import { canInviteUser } from "@/lib/auth/permissions";
import { inviteSuperAdmin } from "@/lib/admin/invitations";
import { inviteSuperAdminSchema } from "@/lib/validations/invitation";

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  if (!canInviteUser(user.role, "SUPER_ADMIN")) {
    return NextResponse.json(
      { error: "Forbidden" },
      { status: 403 }
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON" },
      { status: 400 }
    );
  }

  const parsed = inviteSuperAdminSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid invitation details",
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  try {
    const result = await inviteSuperAdmin(parsed.data);

    // Temporary local-development response.
    // Never return invitation credentials this way in production.
    if (process.env.NODE_ENV !== "development") {
      return NextResponse.json(
        { error: "Email delivery is not configured" },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        message: "Invitation generated",
        invitationUrl: result.invitationUrl,
      },
      {
        status: 201,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error(
      "Invitation failed:",
      error instanceof Error ? error.message : "Unknown error"
    );

    return NextResponse.json(
      { error: "Unable to create invitation" },
      { status: 500 }
    );
  }
}
