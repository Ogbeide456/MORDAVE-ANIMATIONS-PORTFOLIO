import React, { Suspense } from "react"; // Import React and Suspense for async server project loading
import Link from "next/link"; // Import Next.js Link for client-side navigation
import { createClient } from "@/lib/supabase/client"; // Import Supabase client to read published projects
import { SiteFooter, SiteHeader } from "@/components/SiteChrome"; // Import shared Navbar and Footer

const MAIN_PAGES = [ // Primary site pages displayed in the HTML sitemap grid
  { label: "Home", href: "/" }, // Home route
  { label: "About", href: "/about" }, // About route
  { label: "Services", href: "/services" }, // Services route
  { label: "Experience", href: "/experience" }, // Experience route
  { label: "Projects", href: "/projects" }, // Projects route
  { label: "Contact", href: "/contact" }, // Contact route
]; // End MAIN_PAGES array

async function ProjectLinks() { // Async Server Component listing live Supabase project links
  let projects: { slug: string; project_title: string }[] = []; // Default empty list
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) { // Verify Supabase env vars
    try { // Guard against transient fetch errors
      const supabase = createClient(); // Initialize Supabase client
      const { data } = await supabase // Fetch project slugs and titles
        .from("projects") // Target public.projects table
        .select("slug, project_title") // Select only needed columns
        .order("created_at", { ascending: false }); // Sort newest first
      projects = data ?? []; // Use returned rows or empty array
    } catch { // Gracefully handle errors
      projects = []; // Leave list empty on failure
    } // End try/catch
  } // End env check

  if (projects.length === 0) { // Show empty-state message when no projects exist
    return <p className="text-sm text-foreground/60">No projects published yet.</p>; // Empty message
  } // End empty guard

  return ( // Render list of project links
    <ul className="space-y-2.5"> {/* Spaced vertical link list */}
      {projects.map((project) => ( // Render one list item per project
        <li key={project.slug}> {/* Keyed list item */}
          <Link // Navigation link to the project detail page
            href={`/projects/${project.slug}`} // Dynamic project route
            className="text-base underline-offset-4 hover:underline hover:text-secondary transition-colors" // Link styling
          > {/* End Link opening tag */}
            {project.project_title} {/* Project display title */}
          </Link> {/* Close Link */}
        </li> // Close list item
      ))} {/* End projects map */}
    </ul> // Close list
  ); // End return statement
} // End ProjectLinks component

export default function SitemapPage() { // Export human-readable /sitemap page
  return ( // Return page JSX
    <div className="site-shell"> {/* Shared seamless site background wrapper */}
      <SiteHeader /> {/* Shared sticky Navbar */}

      <main className="max-w-4xl mx-auto px-6 py-16 space-y-10 min-h-[60vh]"> {/* Centered sitemap container */}
        <div className="space-y-3"> {/* Page heading and description */}
          <h1 className="text-4xl font-bold tracking-tight">Sitemap</h1> {/* Main heading */}
          <p className="text-foreground/70"> {/* Helper description linking to XML sitemap */}
            Browse every page on the Mordave portfolio, or view the{" "} {/* Leading copy */}
            <a // External/raw XML sitemap link
              href="/sitemap.xml" // XML route URL
              target="_blank" // Open XML in new tab
              rel="noreferrer" // Security attribute
              className="underline underline-offset-4 text-secondary hover:opacity-80" // Accent link style
            > {/* End anchor opening tag */}
              XML sitemap (/sitemap.xml) {/* Link text */}
            </a>{" "} {/* Close anchor */}
            used by Google Search Console. {/* Trailing copy */}
          </p> {/* Close paragraph */}
        </div> {/* Close heading block */}

        <section className="space-y-4"> {/* Main pages directory section */}
          <h2 className="text-xl font-semibold">Main Pages</h2> {/* Subheading */}
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3"> {/* Responsive two-column link grid */}
            {MAIN_PAGES.map((page) => ( // Render each main page card link
              <li key={page.href}> {/* List item keyed by route */}
                <Link // Clickable route card
                  href={page.href} // Page URL
                  className="block px-4 py-3 rounded-lg border border-border bg-background/60 hover:border-secondary transition-colors" // Card link styling
                > {/* End Link opening tag */}
                  {page.label} {/* Page label */}
                </Link> {/* Close Link */}
              </li> // Close list item
            ))} {/* End MAIN_PAGES map */}
          </ul> {/* Close grid list */}
        </section> {/* Close main pages section */}

        <section className="space-y-4"> {/* Dynamic project pages section */}
          <h2 className="text-xl font-semibold">Projects</h2> {/* Subheading */}
          <Suspense fallback={<p className="text-sm text-foreground/60">Loading projects...</p>}> {/* Stream fallback */}
            <ProjectLinks /> {/* Live Supabase project link list */}
          </Suspense> {/* Close Suspense */}
        </section> {/* Close projects section */}
      </main> {/* Close main */}

      <SiteFooter /> {/* Shared Footer */}
    </div> // Close site-shell
  ); // End return statement
} // End SitemapPage component
