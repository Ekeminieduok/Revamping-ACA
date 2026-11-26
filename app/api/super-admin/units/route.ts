
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth/get-current-user";

import {
  createUnitForSuperAdmin,
  listUnitsForSuperAdmin,
} from "@/lib/admin/units";

import { createUnitSchema } from "@/lib/validations/unit";

// Define the authenticated user type
type CurrentUser = NonNullable<
  Awaited<ReturnType<typeof getCurrentUser>>
>;

// Explicit authorization result type
type AuthResult =
  | {
      success: true;
      user: CurrentUser;
    }
  | {
      success: false;
      error: "UNAUTHENTICATED" | "FORBIDDEN";
    };

// Verify the user is an authenticated Super Admin
async function authorizeSuperAdmin(): Promise<AuthResult> {
  const user = await getCurrentUser();

  if (!user) {
    return {
      success: false,
      error: "UNAUTHENTICATED",
    };
  }

  if (user.role !== "SUPER_ADMIN") {
    return {
      success: false,
      error: "FORBIDDEN",
    };
  }

  return {
    success: true,
    user,
  };
}

// Return authorization errors
function authError(
  error: "UNAUTHENTICATED" | "FORBIDDEN"
) {
  return NextResponse.json(
    { error },
    {
      status: error === "UNAUTHENTICATED" ? 401 : 403,
    }
  );
}

// Handle service/database errors
function serviceError(error: unknown) {
  const message =
    error instanceof Error
      ? error.message
      : "UNKNOWN_ERROR";

  switch (message) {
    case "NO_ACTIVE_PPA":
      return NextResponse.json(
        { error: message },
        { status: 403 }
      );

    case "UNIT_ALREADY_EXISTS":
      return NextResponse.json(
        { error: message },
        { status: 409 }
      );

    default:
      console.error("Unit management error:", error);

      return NextResponse.json(
        { error: "INTERNAL_ERROR" },
        { status: 500 }
      );
  }
}

// GET: Fetch all units belonging to the Super Admin's PPA
export async function GET() {
  const auth = await authorizeSuperAdmin();

  if (!auth.success) {
    return authError(auth.error);
  }

  try {
    const units = await listUnitsForSuperAdmin(
      auth.user.id
    );

    return NextResponse.json(
      { units },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    return serviceError(error);
  }
}

// POST: Create a new unit
export async function POST(request: Request) {
  const auth = await authorizeSuperAdmin();

  if (!auth.success) {
    return authError(auth.error);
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

  // Validate the incoming request
  const parsed = createUnitSchema.safeParse(body);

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
    const unit = await createUnitForSuperAdmin(
      auth.user.id,
      parsed.data.name
    );

    return NextResponse.json(
      {
        message: "Unit created successfully",
        unit,
      },
      { status: 201 }
    );
  } catch (error) {
    return serviceError(error);
  }
}
