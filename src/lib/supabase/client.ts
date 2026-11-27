import { createBrowserClient } from "@supabase/ssr";

// For Client Components ("use client"). Uses only the public anon key.
// Row Level Security in the database decides what this client can read or write.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
