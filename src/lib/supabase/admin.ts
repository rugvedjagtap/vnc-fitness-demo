import "server-only"; // Build fails if a Client Component ever imports this file.
import { createClient } from "@supabase/supabase-js";

// Service-role client. BYPASSES Row Level Security.
// Use only inside Route Handlers / Server Actions, after you have verified
// the caller's role yourself (see requireRole in src/lib/auth.ts).
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. See .env.example."
    );
  }

  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
