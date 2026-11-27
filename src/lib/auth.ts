import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ROLE_HOME, type Profile, type Role } from "@/types/roles";

// Returns the signed-in user's profile, or null. Cached per request.
export const getCurrentProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, role, full_name, email, phone, is_active")
    .eq("id", user.id)
    .single();

  if (!data || !data.is_active) return null;
  return data as Profile;
});

// Use at the top of every protected layout, page, Server Action and API route.
// Middleware already blocks bad requests; this is a second, independent check.
export async function requireRole(allowed: Role[]): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (!allowed.includes(profile.role)) redirect(ROLE_HOME[profile.role]);
  return profile;
}
