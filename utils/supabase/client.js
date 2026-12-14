// Import the Supabase browser client
import { createBrowserClient } from "@supabase/ssr";

// Create a reusable Supabase client
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}