const { PDFDocument, StandardFonts, rgb } = require('pdf-lib'); // Declare variable
const fs = require('fs'); // Declare variable

async function generatePDF() { // Define helper function
  const pdfDoc = await PDFDocument.create(); // Declare variable
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 size
  const { width, height } = page.getSize(); // Declare variable
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica); // Declare variable
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold); // Declare variable

  const margin = 40; // Declare variable
  let y = height - margin; // Declare variable

  function addText(text, size, fontObj, x = margin, yPos, color = rgb(0, 0, 0)) { // Define helper function
    page.drawText(text, { x, y: yPos, size, font: fontObj, color }); // PDF generator statement
    return yPos - size * 1.2; // return new y position
  } // Close block

  function addParagraph(text, size, fontObj, yPos, maxWidth) { // Define helper function
    // Sanitize: replace newlines and non-WinAnsi characters
    const sanitizedText = text.replace(/\n/g, ' ').replace(/[^\x00-\x7F]/g, ''); // Declare variable
    const words = sanitizedText.split(' '); // Declare variable
    let line = ''; // Declare variable
    let currentY = yPos; // Declare variable

    for (const word of words) { // Loop over items
      const testLine = line ? line + ' ' + word : word; // Declare variable
      const widthOfLine = fontObj.widthOfTextAtSize(testLine, size); // Declare variable
      if (widthOfLine > maxWidth && line !== '') { // Conditional check
        currentY = addText(line, size, fontObj, margin, currentY); // PDF generator statement
        line = word; // PDF generator statement
      } else { // PDF generator statement
        line = testLine; // PDF generator statement
      } // Close block
    } // Close block
    if (line !== '') { // Conditional check
      currentY = addText(line, size, fontObj, margin, currentY); // PDF generator statement
    } // Close block
    return currentY - size * 0.6; // Return value
  } // Close block

  function heading(text, yPos) { // Define helper function
    return addText(text, 16, boldFont, margin, yPos, rgb(0.1, 0.3, 0.6)) - 10; // Return value
  } // Close block

  function subheading(text, yPos) { // Define helper function
    return addText(text, 12, boldFont, margin, yPos, rgb(0.2, 0.4, 0.7)) - 8; // Return value
  } // Close block

  // Title
  y = addText("MORDAVE ANIMATIONS PORTFOLIO - Project Summary", 20, boldFont, margin, y, rgb(0.1, 0.3, 0.6)); // PDF generator statement
  y -= 20; // PDF generator statement

  // Project Structure
  y = heading("1. Project Structure Overview", y); // PDF generator statement
  y = subheading("app/ (The Application Router)", y); // PDF generator statement
  y = addParagraph( // PDF generator statement
    "This is the core of your Next.js project. It maps the URL structure to the files.", // PDF generator statement
    10, font, y, width - margin * 2 // PDF generator statement
  ); // PDF generator statement
  y -= 4; // PDF generator statement

  const appStructure = [ // Declare variable
    "layout.tsx - Defines the global shell (header, footer, theme providers) that wraps every page.", // PDF generator statement
    "page.tsx - Your root landing page.", // PDF generator statement
    "mordaveadmin/page.tsx - The Admin Dashboard where you add/delete projects. Uses client components for interactivity.", // PDF generator statement
    "mordaveadmin/sign-in/page.tsx - The authentication gatekeeper.", // PDF generator statement
    "projects/[slug]/page.tsx - A dynamic route template. [slug] acts as a variable; when you visit /projects/my-cool-project, the code fetches data from Supabase using that slug.", // PDF generator statement
    "projects.css - Styling specific to project display cards.", // PDF generator statement
  ]; // PDF generator statement

  for (const item of appStructure) { // Loop over items
    y = addParagraph(item, 10, font, y, width - margin * 2); // PDF generator statement
    y -= 6; // PDF generator statement
  } // Close block

  y -= 10; // PDF generator statement

  // Components
  y = subheading("components/ (UI Building Blocks)", y); // PDF generator statement
  const componentsStructure = [ // Declare variable
    "PortfolioContent.tsx - Fetches the list of projects from Supabase and renders them into the main grid.", // PDF generator statement
    "PaintSplashLoader.tsx - The artistic transition screen you see on entry.", // PDF generator statement
    "ThemeToggle.tsx - Manages the dark/light mode toggle.", // PDF generator statement
    "ui/ - Low-level interface components (e.g., buttons).", // PDF generator statement
  ]; // PDF generator statement
  for (const item of componentsStructure) { // Loop over items
    y = addParagraph(item, 10, font, y, width - margin * 2); // PDF generator statement
    y -= 6; // PDF generator statement
  } // Close block

  y -= 10; // PDF generator statement

  // Lib
  y = subheading("lib/ (Utilities)", y); // PDF generator statement
  const libStructure = [ // Declare variable
    "supabase/client.ts - Initialized for client-side code (browsers). Used to interact with Supabase.", // PDF generator statement
    "supabase/server.ts - Initialized for server-side operations.", // PDF generator statement
    "supabase/service.ts - Uses your 'Service Role' key, which has administrative privileges.", // PDF generator statement
    "utils.ts - General utility functions.", // PDF generator statement
  ]; // PDF generator statement
  for (const item of libStructure) { // Loop over items
    y = addParagraph(item, 10, font, y, width - margin * 2); // PDF generator statement
    y -= 6; // PDF generator statement
  } // Close block

  y -= 20; // PDF generator statement

  // Environment Variables
  y = heading("2. Environment Variables (.env.local)", y); // PDF generator statement
  y = addParagraph( // PDF generator statement
    "These are your project's 'keys to the kingdom.' Never share or commit these.", // PDF generator statement
    10, font, y, width - margin * 2 // PDF generator statement
  ); // PDF generator statement
  y -= 8; // PDF generator statement

  const envVars = [ // Declare variable
    "NEXT_PUBLIC_SUPABASE_URL - The public address of your project's Supabase instance.", // PDF generator statement
    "NEXT_PUBLIC_SUPABASE_ANON_KEY - A public key that allows your frontend to securely fetch data (limited by RLS policies).", // PDF generator statement
    "SUPABASE_SERVICE_ROLE_KEY - The Master Key. This gives full, uninhibited access to your database. It must never leave lib/supabase/service.ts or be exposed to the client.", // PDF generator statement
  ]; // PDF generator statement
  for (const item of envVars) { // Loop over items
    y = addParagraph(item, 10, font, y, width - margin * 2); // PDF generator statement
    y -= 6; // PDF generator statement
  } // Close block

  y -= 20; // PDF generator statement

  // How it Relates
  y = heading("3. How Everything Relates", y); // PDF generator statement
  y = addParagraph( // PDF generator statement
    "1. Authentication: mordaveadmin/sign-in checks credentials using the anon_key. If successful, it redirects to mordaveadmin/page.tsx.", // PDF generator statement
    10, font, y, width - margin * 2 // PDF generator statement
  ); // PDF generator statement
  y -= 6; // PDF generator statement
  y = addParagraph( // PDF generator statement
    "2. Data Creation: mordaveadmin/page.tsx takes files -> uploads them to Supabase Storage -> gets public URLs -> inserts record into projects table.", // PDF generator statement
    10, font, y, width - margin * 2 // PDF generator statement
  ); // PDF generator statement
  y -= 6; // PDF generator statement
  y = addParagraph( // PDF generator statement
    "3. Data Consumption: PortfolioContent.tsx (on home page) and projects/[slug]/page.tsx (the dynamic detail page) use the client to query the projects table and render the content stored earlier.", // PDF generator statement
    10, font, y, width - margin * 2 // PDF generator statement
  ); // PDF generator statement
  y -= 6; // PDF generator statement
  y = addParagraph( // PDF generator statement
    "4. Database: supabase_setup.sql is your source of truth for the database schema, creating the table and setting the permissions (RLS) that allow the anon_key to read but restrict write/delete access to authenticated users.", // PDF generator statement
    10, font, y, width - margin * 2 // PDF generator statement
  ); // PDF generator statement

  y -= 20; // PDF generator statement

  // Key Code Sections
  y = heading("4. Key Code Sections", y); // PDF generator statement

  y = subheading("a) Dynamic Route: app/projects/[slug]/page.tsx", y); // PDF generator statement
  const routeCode = `import React from 'react';
import { createClient } from "@/lib/supabase/client";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function ProjectDetails({ slugPromise }: { slugPromise: Promise<{ slug: string }> }) {
  const { slug } = await slugPromise;
  const supabase = createClient();
  const { data: project } = await supabase.from("projects").select("*").eq("slug", slug).single();
  if (!project) notFound();
  // ... renders project title, cover image, description, and media gallery
}

export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading project...</div>}>
      <ProjectDetails slugPromise={params} />
    </Suspense>
  );
}`;
  y = addParagraph(routeCode, 8, font, y, width - margin * 2); // PDF generator statement
  y -= 10; // PDF generator statement

  y = subheading("b) Admin Save Logic: app/mordaveadmin/page.tsx", y); // PDF generator statement
  const saveCode = `async function handleSaveProject() {
  if (!coverFile || !title) return alert("Title and Cover Image are required");
  setLoading(true);
  try {
    // Upload cover image to Supabase Storage
    const { data: coverData, error: coverError } = await supabase.storage.from("project-assets").upload("covers/" + Date.now() + "-" + coverFile.name, coverFile);
    if (coverError) throw coverError;
    const { data: { publicUrl: coverUrl } } = supabase.storage.from("project-assets").getPublicUrl(coverData.path);

    // Upload media files
    const mediaUrls = await Promise.all(mediaFiles.map(async (file) => {
      const { data, error } = await supabase.storage.from("project-assets").upload("media/" + Date.now() + "-" + file.name, file);
      if (error) throw error;
      return supabase.storage.from("project-assets").getPublicUrl(data.path).data.publicUrl;
    }));

    const slug = title.toLowerCase().replace(/\s+/g, '-') + "-" + Date.now();
    await supabase.from("projects").insert({
      project_title: title,
      project_description: description,
      cover_image: coverUrl,
      related_images_and_videos: mediaUrls,
      slug: slug,
    });
    fetchProjects();
  } catch (e) {
    alert("Error saving project: " + e.message);
  } finally {
    setLoading(false);
  }
}`;
  y = addParagraph(saveCode, 8, font, y, width - margin * 2); // PDF generator statement
  y -= 10; // PDF generator statement

  y = subheading("c) Database Schema: supabase_setup.sql", y); // PDF generator statement
  const schemaCode = `create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  cover_image text not null,
  project_title text not null,
  project_description text not null,
  related_images_and_videos text[] default '{}',
  slug text unique not null,
  created_at timestamptz not null default now()
);
-- Row Level Security enabled
-- Public read access for anon and authenticated users
-- Full write access only for authenticated users
-- Storage bucket 'project-assets' created as public with authenticated read/write/delete policies`;
  y = addParagraph(schemaCode, 8, font, y, width - margin * 2); // PDF generator statement

  const pdfBytes = await pdfDoc.save(); // Declare variable
  fs.writeFileSync('PROJECT_SUMMARY.pdf', pdfBytes); // PDF generator statement
  console.log('PDF generated: PROJECT_SUMMARY.pdf'); // PDF generator statement
} // Close block

generatePDF().catch(err => console.error(err)); // PDF generator statement
