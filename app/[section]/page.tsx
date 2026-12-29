import { notFound } from "next/navigation"; // Import Next.js helper to return a 404 page
import { SectionPageClient } from "@/components/SectionPageClient"; // Import single-section client wrapper

export const instant = false; // Disable instant shell optimization for dynamic section params

const SECTIONS = ["about", "services", "experience", "projects", "contact"]; // Valid standalone section routes

export function generateStaticParams() { // Pre-declare static route parameters for all sections
  return SECTIONS.map((section) => ({ section })); // Return array of { section } objects for Next.js build
} // End generateStaticParams

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) { // Dynamic /[section] route handler
  const { section } = await params; // Await dynamic route parameter in Next.js 16
  if (!SECTIONS.includes(section)) notFound(); // Show 404 page for unknown section slugs
  return <SectionPageClient section={section} />; // Render only the requested section with Navbar and Footer
} // End SectionPage component
