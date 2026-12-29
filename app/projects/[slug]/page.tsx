import React, { Suspense } from "react"; // Import React and Suspense for async data streaming
import Link from "next/link"; // Import Next.js Link for back navigation
import { notFound } from "next/navigation"; // Import Next.js 404 helper when slug does not exist
import { ArrowLeft } from "lucide-react"; // Import back arrow icon from lucide-react
import { createClient } from "@/lib/supabase/client"; // Import Supabase client to fetch project details
import { SOFTWARE_BY_NAME } from "@/lib/softwares"; // Import lookup map for software SVG icons
import { SiteFooter, SiteHeader } from "@/components/SiteChrome"; // Import shared Navbar and Footer

async function ProjectDetails({ slugPromise }: { slugPromise: Promise<{ slug: string }> }) { // Async project loader component
  const { slug } = await slugPromise; // Await dynamic slug route parameter
  const supabase = createClient(); // Initialize Supabase client
  const { data: project } = await supabase // Query single project matching the slug
    .from("projects") // Target public.projects table
    .select("*") // Select all project columns including extra_description and softwares_used
    .eq("slug", slug) // Filter by URL slug
    .single(); // Expect a single project record

  if (!project) notFound(); // Trigger 404 page if no matching project exists

  const media: string[] = Array.isArray(project.related_images_and_videos) // Safely normalize related media array
    ? project.related_images_and_videos // Use stored URLs when present
    : []; // Default to empty array if null
  const softwares: string[] = Array.isArray(project.softwares_used) // Safely normalize softwares_used array
    ? project.softwares_used // Use stored software names when present
    : []; // Default to empty array if null

  return ( // Render full project detail page with shared site chrome
    <div className="site-shell"> {/* Shared seamless background matching main website */}
      <SiteHeader /> {/* Shared sticky Navbar */}

      <main className="project-detail-container"> {/* Centered responsive project layout wrapper */}
        <Link href="/projects" className="project-detail-back"> {/* Back link returning to Projects section */}
          <ArrowLeft size={16} aria-hidden="true" /> {/* Left arrow icon */}
          <span>Back to Projects</span> {/* Link text */}
        </Link> {/* Close back link */}

        <article> {/* Semantic article wrapping project details */}
          <h1 className="project-detail-title">{project.project_title}</h1> {/* Bold large project title */}

          <div className="project-detail-cover"> {/* Full-width rounded cover image frame */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={project.cover_image} alt={project.project_title} /> {/* Project cover image */}
          </div> {/* Close cover wrapper */}

          <div className="project-detail-grid"> {/* Two-column grid: main left, softwares sidebar right */}
            <div className="project-detail-main"> {/* Left-aligned main details column */}
              {project.project_description && ( // Show main description section when present
                <section className="project-detail-section"> {/* Description section */}
                  <h2 className="project-detail-heading">Description</h2> {/* Section heading */}
                  <p className="project-detail-copy">{project.project_description}</p> {/* Main description text */}
                </section> // Close Description section
              )} {/* End description check */}

              {project.extra_description && ( // Show extra details section when present
                <section className="project-detail-section"> {/* More details section */}
                  <h2 className="project-detail-heading">More details</h2> {/* Section heading */}
                  <p className="project-detail-copy">{project.extra_description}</p> {/* Extra description text */}
                </section> // Close More details section
              )} {/* End extra_description check */}

              {media.length > 0 && ( // Show media gallery only when project has uploaded media
                <section className="project-detail-section"> {/* Related media section */}
                  <h2 className="project-detail-heading">Related Images/Videos of the Project</h2> {/* Heading */}
                  <div className="project-detail-media-grid"> {/* Responsive media grid */}
                    {media.map((url, i) => // Render video player or image per uploaded URL
                      /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url) ? ( // Check file extension ignoring query params
                        <video // HTML5 video player for video assets
                          key={i} // List key by index
                          src={url} // Storage public URL
                          controls // Enable play/pause/volume controls
                          className="project-detail-media-item" // Responsive rounded video styling
                        /> // End video element
                      ) : ( // Otherwise render as an image
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img // Related project image
                          key={i} // List key by index
                          src={url} // Storage public URL
                          alt={`${project.project_title} media ${i + 1}`} // Descriptive alt text
                          className="project-detail-media-item" // Responsive rounded image styling
                        /> // End img element
                      ), // End video/image ternary
                    )} {/* End media map */}
                  </div> {/* Close media grid */}
                </section> // Close media section
              )} {/* End media check */}
            </div> {/* Close left column */}

            <aside className="project-detail-sidebar"> {/* Sticky right sidebar for softwares list */}
              <h2 className="project-stack-heading">Softwares used in building this Project</h2> {/* Sidebar heading */}
              {softwares.length > 0 ? ( // Render chip badges when softwares were selected
                <div className="project-stack-list"> {/* Wrapped flex list of chips */}
                  {softwares.map((name) => { // Render each selected software chip
                    const sw = SOFTWARE_BY_NAME.get(name); // Look up standard SVG icon metadata
                    return ( // Return chip JSX
                      <span key={name} className="project-stack-chip"> {/* Rounded chip badge */}
                        {sw && ( // Render SVG icon if matched in shared map
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img // Standard software SVG logo
                            src={sw.icon} // Public SVG icon path
                            alt="" // Decorative beside visible software name
                            aria-hidden="true" // Hide redundant image from screen readers
                            className={`project-stack-icon${sw.invertDark ? " software-icon-dark-invert" : ""}`} // Invert monochrome icons in dark mode
                          /> // End icon img
                        )} {/* End icon guard */}
                        <span>{name}</span> {/* Software name label */}
                      </span> // Close chip
                    ); // End map return
                  })} {/* End softwares map */}
                </div> // Close chip list
              ) : ( // Fallback when no softwares were selected
                <p className="project-stack-empty">Not specified</p> // Empty-state caption
              )} {/* End softwares conditional */}
            </aside> {/* Close sidebar */}
          </div> {/* Close two-column grid */}
        </article> {/* Close project article */}
      </main> {/* Close main */}

      <SiteFooter /> {/* Shared site Footer */}
    </div> // Close site-shell
  ); // End return statement
} // End ProjectDetails component

export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) { // Route entry for /projects/[slug]
  return ( // Wrap async project details in Suspense boundary
    <Suspense fallback={<div className="p-8 text-center">Loading project...</div>}> {/* Loading fallback UI */}
      <ProjectDetails slugPromise={params} /> {/* Stream project content once resolved */}
    </Suspense> // Close Suspense
  ); // End return statement
} // End ProjectPage component
