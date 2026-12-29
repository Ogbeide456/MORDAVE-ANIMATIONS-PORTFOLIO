import { createBrowserClient } from "@supabase/ssr"; // Import Supabase browser client helper for Client Components

export function createClient() { // Create a Supabase client configured for browser environments
  return createBrowserClient( // Instantiate the browser client using public environment variables
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // Public URL of the Supabase project
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, // Public anon key governed by Row Level Security policies
  ); // End createBrowserClient call
} // End createClient helper
