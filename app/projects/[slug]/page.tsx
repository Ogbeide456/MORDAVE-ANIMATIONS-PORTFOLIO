import React from 'react';
import { createClient } from "@/lib/supabase/client";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function ProjectDetails({ slugPromise }: { slugPromise: Promise<{ slug: string }> }) {
  const { slug } = await slugPromise;
  const supabase = createClient();
  const { data: project } = await supabase
    .from("projects")
    .select("*")
    .eq("slug", slug)
    .single();

  if (!project) notFound();

  return (
    <div className="min-h-screen bg-background text-foreground p-8 max-w-4xl mx-auto">
      <h1 className="text-4xl font-bold mb-4">{project.project_title}</h1>
      <img src={project.cover_image} alt={project.project_title} className="w-full h-auto rounded-lg mb-8" />
      <p className="text-lg mb-8">{project.project_description}</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {(project.related_images_and_videos as string[]).map((url, i) => (
          url.match(/\.(mp4|webm|mov)$/) ? (
            <video key={i} src={url} controls className="w-full rounded-lg" />
          ) : (
            <img key={i} src={url} alt="Related" className="w-full rounded-lg" />
          )
        ))}
      </div>
    </div>
  );
}

export default function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="p-8 text-center">Loading project...</div>}>
      <ProjectDetails slugPromise={params} />
    </Suspense>
  );
}
