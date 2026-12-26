import { notFound } from "next/navigation";
import { SectionPageClient } from "@/components/SectionPageClient";

const SECTIONS = ["about", "services", "experience", "projects", "contact"];

export function generateStaticParams() {
  return SECTIONS.map((section) => ({ section }));
}

export default async function SectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (!SECTIONS.includes(section)) notFound();
  return <SectionPageClient section={section} />;
}
