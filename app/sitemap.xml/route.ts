import { createClient } from "@/lib/supabase/client"; // Import browser/public Supabase client to list project slugs

const STATIC_ROUTES = [ // Main site pages always included in sitemap.xml
  { path: "", changefreq: "weekly", priority: "1.0" }, // Home page (/) — highest priority
  { path: "about", changefreq: "monthly", priority: "0.8" }, // About page (/about)
  { path: "services", changefreq: "monthly", priority: "0.8" }, // Services page (/services)
  { path: "experience", changefreq: "monthly", priority: "0.8" }, // Experience page (/experience)
  { path: "projects", changefreq: "weekly", priority: "0.9" }, // Projects gallery page (/projects)
  { path: "contact", changefreq: "monthly", priority: "0.8" }, // Contact page (/contact)
]; // End STATIC_ROUTES array

function escapeXml(value: string) { // Escape special XML characters so generated sitemap stays valid
  return value // Start with raw string value
    .replace(/&/g, "&amp;") // Escape ampersand
    .replace(/</g, "&lt;") // Escape less-than symbol
    .replace(/>/g, "&gt;") // Escape greater-than symbol
    .replace(/"/g, "&quot;") // Escape double quote
    .replace(/'/g, "&apos;"); // Escape single quote
} // End escapeXml helper

function buildUrlEntry(loc: string, changefreq: string, priority: string, lastmod?: string) { // Format one <url> XML node
  const lastmodTag = lastmod ? `\n    <lastmod>${escapeXml(lastmod)}</lastmod>` : ""; // Add optional <lastmod> tag
  return `  <url>\n    <loc>${escapeXml(loc)}</loc>${lastmodTag}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`; // Return formatted <url> block
} // End buildUrlEntry helper

export async function GET() { // HTTP GET handler serving /sitemap.xml
  const rawBaseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://mordaveportfolio.netlify.app"; // Read site origin or Netlify URL fallback
  const baseUrl = rawBaseUrl.replace(/\/+$/, ""); // Strip any trailing slashes to avoid double slashes

  const entries: string[] = STATIC_ROUTES.map(({ path, changefreq, priority }) => // Build XML entries for static pages
    buildUrlEntry(`${baseUrl}${path ? `/${path}` : "/"}`, changefreq, priority), // Append formatted route entry
  ); // End STATIC_ROUTES map

  // Include published project detail pages when Supabase is configured and reachable.
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) { // Ensure env vars exist
    try { // Guard against network or database errors
      const supabase = createClient(); // Initialize Supabase client
      const { data: projects } = await supabase // Query published project slugs and timestamps
        .from("projects") // Target public.projects table
        .select("slug, created_at") // Fetch only fields needed for sitemap entries
        .order("created_at", { ascending: false }); // Order newest projects first

      for (const project of projects ?? []) { // Loop over returned project rows safely
        if (!project.slug) continue; // Skip rows missing a slug
        const lastmod = project.created_at // Format ISO date (YYYY-MM-DD) when created_at exists
          ? new Date(project.created_at).toISOString().split("T")[0] // Extract date portion
          : undefined; // Omit lastmod if missing
        entries.push( // Add dynamic /projects/[slug] entry
          buildUrlEntry( // Build formatted XML <url> node
            `${baseUrl}/projects/${encodeURIComponent(project.slug)}`, // Encode slug safely in URL
            "monthly", // Suggested crawl frequency
            "0.7", // Priority relative to main pages
            lastmod, // Optional last modification date
          ), // End buildUrlEntry call
        ); // End entries.push
      } // End projects loop
    } catch { // Fallback gracefully if Supabase fetch fails
      // Keep static routes valid in sitemap even if Supabase is temporarily unavailable.
    } // End try/catch
  } // End Supabase env guard

  return new Response( // Return raw XML HTTP response
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`, // Full XML sitemap payload
    { headers: { "Content-Type": "application/xml; charset=utf-8" } }, // Set proper XML Content-Type header
  ); // End Response constructor
} // End GET handler
