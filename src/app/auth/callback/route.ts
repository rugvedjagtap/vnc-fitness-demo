import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Supabase email links land here with a one-time ?code=. We swap it for a session.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    // /login forwards signed-in users to the right dashboard for their role.
    if (!error) return NextResponse.redirect(`${origin}/login`);
  }

  return NextResponse.redirect(`${origin}/login?error=confirmation`);
}
