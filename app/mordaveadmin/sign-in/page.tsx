"use client"; // Mark this file as a Client Component because it uses hooks and browser Supabase auth

import { useState, useEffect } from "react"; // Import React hooks for form state (useEffect retained from existing file)
import { useRouter } from "next/navigation"; // Import Next.js router for post-login navigation
import { createClient } from "@/lib/supabase/client"; // Import browser Supabase client factory
import { ThemeToggle } from "@/components/ThemeToggle"; // Import shared light/dark theme toggle

export default function SignInPage() { // Export the admin sign-in page (/mordaveadmin/sign-in)
  const router = useRouter(); // Initialize router for redirecting after login
  const [email, setEmail] = useState(""); // Controlled email input state
  const [password, setPassword] = useState(""); // Controlled password input state
  const [error, setError] = useState<string | null>(null); // Authentication error message state
  const [loading, setLoading] = useState(false); // Tracks whether sign-in request is running

  async function handleSubmit(e: React.FormEvent) { // Handle sign-in form submission
    e.preventDefault(); // Prevent default page reload
    setError(null); // Clear any prior error message
    setLoading(true); // Disable button and show Signing in state
    const supabase = createClient(); // Create browser Supabase client
    const { error } = await supabase.auth.signInWithPassword({ email, password }); // Authenticate with Supabase
    setLoading(false); // Re-enable button after response
    if (error) { // Handle invalid credentials or auth error
      setError(error.message); // Show returned Supabase error message
      return; // Stop before redirecting
    } // End error check
    router.push("/mordaveadmin"); // Navigate to the protected admin dashboard
    router.refresh(); // Refresh server/middleware auth state
  } // End handleSubmit handler

  return ( // Render the sign-in screen
    <> {/* React fragment wrapper */}
      <div className="min-h-screen flex flex-col bg-background text-foreground relative"> {/* Full-height centered page */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-4"> {/* Top-right theme toggle container */}
          <ThemeToggle /> {/* Light/dark theme toggle */}
        </div> {/* Close theme toggle container */}
        <div className="flex-1 flex items-center justify-center p-6"> {/* Vertically/horizontally center form */}
          <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4"> {/* Compact sign-in form */}
            <h1 className="text-2xl font-semibold">Admin sign in</h1> {/* Form heading */}
            <input // Email input field
              type="email" // Browser email validation type
              required // Mark required
              placeholder="Email" // Placeholder text
              value={email} // Controlled value
              onChange={(e) => setEmail(e.target.value)} // Update email state
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-secondary" // Input styling
            /> {/* End email input */}
            <input // Password input field
              type="password" // Mask password characters
              required // Mark required
              placeholder="Password" // Placeholder text
              value={password} // Controlled value
              onChange={(e) => setPassword(e.target.value)} // Update password state
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-secondary" // Input styling
            /> {/* End password input */}
            {error && <p className="text-sm text-red-500">{error}</p>} {/* Display auth error if present */}
            <button // Submit sign-in button
              type="submit" // Trigger form onSubmit
              disabled={loading} // Prevent double submission
              className="w-full rounded-md bg-secondary text-secondary-foreground px-3 py-2 font-medium disabled:opacity-50 hover:opacity-90 transition-opacity" // Button styling
            > {/* End button opening tag */}
              {loading ? "Signing in..." : "Sign in"} {/* Dynamic label during request */}
            </button> {/* Close button */}
          </form> {/* Close form */}
        </div> {/* Close center container */}
      </div> {/* Close outer page wrapper */}
    </> // Close fragment
  ); // End return statement
} // End SignInPage component
