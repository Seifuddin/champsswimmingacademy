
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    const loginUrl = new URL("/admin/login", origin);
    loginUrl.searchParams.set(
      "error",
      "Your authentication link is missing or has expired. Please request another one."
    );

    return NextResponse.redirect(loginUrl);
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    const loginUrl = new URL("/admin/login", origin);
    loginUrl.searchParams.set(
      "error",
      "Your authentication link is invalid or has expired. Please request another one."
    );

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.redirect(
    new URL("/admin/setup-password", origin)
  );
}
