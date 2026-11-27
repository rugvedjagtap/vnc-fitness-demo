import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";
import {
  ROLE_HOME,
  canAccess,
  isProtectedPath,
  type Role,
} from "@/types/roles";

// Copies refreshed session cookies onto a redirect so the login is not lost.
function redirectTo(request: NextRequest, source: NextResponse, path: string, search?: string) {
  const url = request.nextUrl.clone();
  url.pathname = path;
  url.search = search ?? "";
  const redirect = NextResponse.redirect(url);
  source.cookies.getAll().forEach((c) => redirect.cookies.set(c));
  return redirect;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // DEMO MODE: /demo runs entirely in the browser with sample data.
  // It needs no Supabase and no login, so skip all auth checks here.
  // (To remove demo mode later, delete this block and the src/app/demo folder.)
  if (pathname === "/demo" || pathname.startsWith("/demo/")) {
    return NextResponse.next();
  }

  // Supabase not configured yet (no .env.local): keep public pages working
  // and send protected areas back to the home page instead of crashing.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    if (isProtectedPath(pathname)) return NextResponse.redirect(new URL("/", request.url));
    return NextResponse.next();
  }

  const { supabase, user, response } = await updateSession(request);

  // Look up the role using the user's own session (allowed by RLS).
  let role: Role | null = null;
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();
    if (profile?.is_active) role = profile.role as Role;
  }

  // 1. Protected area without a valid, active account -> login
  if (isProtectedPath(pathname) && !role) {
    if (user) await supabase.auth.signOut(); // deactivated or missing profile
    return redirectTo(request, response, "/login", `?next=${encodeURIComponent(pathname)}`);
  }

  // 2. Wrong role for this area -> send them to their own home
  if (role && isProtectedPath(pathname) && !canAccess(role, pathname)) {
    return redirectTo(request, response, ROLE_HOME[role]);
  }

  // 3. Already logged in -> skip the login/register pages
  if (role && (pathname === "/login" || pathname === "/register")) {
    return redirectTo(request, response, ROLE_HOME[role]);
  }

  return response;
}

export const config = {
  matcher: [
    // Run on everything except static files and images
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
