
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type");

  const origin = request.nextUrl.origin;

  if (!tokenHash || type !== "invite") {
    return NextResponse.redirect(
      new URL("/login?error=invalid-invite", origin)
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.verifyOtp({
    token_hash: tokenHash,
    type: "invite",
  });

  if (error) {
    return NextResponse.redirect(
      new URL("/login?error=expired-invite", origin)
    );
  }

  return NextResponse.redirect(
    new URL("/setup-password", origin)
  );
}
