import { createServerClient } from "@supabase/ssr"; // Import Supabase SSR client creator for server contexts
import { cookies } from "next/headers"; // Import Next.js cookies API to read and write session cookies

export async function createClient() { // Create a server-side Supabase client bound to request cookies
  const cookieStore = await cookies(); // Await the incoming request cookie store
  return createServerClient( // Build the SSR Supabase client
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // Public URL of the Supabase project
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, // Public anon key governed by RLS policies
    { // Client configuration options
      cookies: { // Cookie adapter required by @supabase/ssr
        getAll() { // Read all cookies from the current request
          return cookieStore.getAll(); // Forward all cookies to Supabase Auth
        }, // End getAll
        setAll(cookiesToSet) { // Persist updated auth cookies back to the response
          try { // Guard against calling set from read-only Server Components
            cookiesToSet.forEach(({ name, value, options }) => // Iterate over cookies to write
              cookieStore.set(name, value, options), // Write each cookie with its options
            ); // End forEach
          } catch { // Ignore cookie-write errors in Server Components
            // called from Server Component; ignore
          } // End try/catch
        }, // End setAll
      }, // End cookies adapter
    }, // End client options
  ); // End createServerClient call
} // End createClient helper
