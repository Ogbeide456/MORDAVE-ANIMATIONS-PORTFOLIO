import { createServerClient } from "@supabase/ssr"; // Import Supabase server client factory

export function createServiceRoleClient() { // Create an elevated server-only Supabase client
  return createServerClient( // Instantiate client using the service role key (bypasses RLS)
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // Public URL of the Supabase project
    process.env.SUPABASE_SERVICE_ROLE_KEY!, // Secret admin key — never expose to the browser
    { // Client configuration options
      cookies: { // No-op cookie adapter since service role does not use user sessions
        getAll() { // Return no cookies
          return []; // Empty cookie array
        }, // End getAll
        setAll() {}, // Do not write cookies
      }, // End cookies adapter
    }, // End client options
  ); // End createServerClient call
} // End createServiceRoleClient helper
