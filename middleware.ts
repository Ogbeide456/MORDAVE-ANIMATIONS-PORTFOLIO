import { createServerClient } from "@supabase/ssr"; // Import Supabase SSR client helper for middleware
import { NextResponse, type NextRequest } from "next/server"; // Import Next.js response and request types

export async function middleware(request: NextRequest) { // Intercept requests matching /mordaveadmin/:path*
  let supabaseResponse = NextResponse.next({ request }); // Start with a default pass-through response
  const supabase = createServerClient( // Create a Supabase client tied to request/response cookies
    process.env.NEXT_PUBLIC_SUPABASE_URL!, // Public Supabase project URL
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, // Public Supabase anon key
    { // Supabase client options
      cookies: { // Cookie bridge synchronizing refreshed sessions
        getAll() { // Read all cookies from incoming request
          return request.cookies.getAll(); // Return request cookies
        }, // End getAll
        setAll(cookiesToSet) { // Mirror updated cookies onto both request and response
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value)); // Update request cookies
          supabaseResponse = NextResponse.next({ request }); // Rebuild response carrying updated request cookies
          cookiesToSet.forEach(({ name, value, options }) => // Write every refreshed cookie to response
            supabaseResponse.cookies.set(name, value, options), // Apply cookie with attributes
          ); // End response forEach
        }, // End setAll
      }, // End cookies adapter
    }, // End client options
  ); // End createServerClient

  const { // Destructure authenticated user result
    data: { user }, // Current signed-in user (null if unauthenticated)
  } = await supabase.auth.getUser(); // Validate session with Supabase Auth server

  const { pathname } = request.nextUrl; // Read the requested URL path
  const isSignIn = pathname === "/mordaveadmin/sign-in"; // Check if user is visiting the sign-in page
  const isAdmin = pathname.startsWith("/mordaveadmin"); // Check if user is visiting any admin route

  if (isAdmin && !isSignIn && !user) { // Block unauthenticated access to protected admin routes
    const url = request.nextUrl.clone(); // Clone current URL to preserve origin
    url.pathname = "/mordaveadmin/sign-in"; // Redirect target to sign-in screen
    return NextResponse.redirect(url); // Send HTTP redirect to sign-in page
  } // End unauthenticated redirect guard

  if (isSignIn && user) { // Redirect already-authenticated admins away from sign-in
    const url = request.nextUrl.clone(); // Clone current URL to preserve origin
    url.pathname = "/mordaveadmin"; // Redirect target to admin dashboard
    return NextResponse.redirect(url); // Send HTTP redirect to dashboard
  } // End authenticated redirect guard

  return supabaseResponse; // Allow request through with any refreshed cookies
} // End middleware function

export const config = { // Next.js middleware configuration
  matcher: ["/mordaveadmin/:path*"], // Run middleware only on admin routes
}; // End config
