"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Plus, User, LogOut, X, Upload } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PaintSplashLoader } from "@/components/PaintSplashLoader";
import Link from "next/link";

export default function AdminDashboard() {
  const supabase = createClient();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [splashVisible, setSplashVisible] = useState(true);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);

  useEffect(() => {
    fetchProjects();
  }, []);

  async function fetchProjects() {
    const { data } = await supabase.from("projects").select("*");
    setProjects(data || []);
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.refresh();
  }

  async function removeProject(id: string) {
    await supabase.from("projects").delete().eq("id", id);
    fetchProjects();
  }

  async function handleSaveProject() {
    if (!coverFile || !title) return alert("Title and Cover Image are required");

    setLoading(true);
    try {
      const { data: coverData, error: coverError } = await supabase.storage
        .from("project-assets")
        .upload(`covers/${Date.now()}-${coverFile.name}`, coverFile);
      if (coverError) throw coverError;

      const { data: { publicUrl: coverUrl } } = supabase.storage
        .from("project-assets")
        .getPublicUrl(coverData.path);

      const mediaUrls = await Promise.all(
        mediaFiles.map(async (file) => {
          const { data, error } = await supabase.storage
            .from("project-assets")
            .upload(`media/${Date.now()}-${file.name}`, file);
          if (error) throw error;
          return supabase.storage.from("project-assets").getPublicUrl(data.path).data.publicUrl;
        })
      );

      await supabase.from("projects").insert({
        project_title: title,
        project_description: description,
        cover_image: coverUrl,
        related_images_and_videos: mediaUrls,
        slug: title.toLowerCase().replace(/\s+/g, '-'),
      });

      setShowAddForm(false);
      setTitle(""); setDescription(""); setCoverFile(null); setMediaFiles([]);
      fetchProjects();
    } catch (e) {
      alert("Error saving project: " + (e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {splashVisible && <PaintSplashLoader onComplete={() => setSplashVisible(false)} />}
      <div className="min-h-screen bg-background text-foreground">
        <header className="p-6 flex justify-between items-center border-b border-border">
          <Link href="/" className="text-xl font-bold tracking-tight">MORDAVE</Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-10 h-10 rounded-full bg-border/20 flex items-center justify-center hover:bg-border/40 transition-colors"
              >
                <User size={20} />
              </button>
              {profileOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-background border border-border rounded-md shadow-lg py-1 z-50">
                  <button
                    onClick={handleSignOut}
                    className="w-full px-4 py-2 text-left flex items-center gap-2 hover:bg-border/10"
                  >
                    <LogOut size={16} /> Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div
              onClick={() => setShowAddForm(true)}
              className="aspect-video rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-secondary transition-colors"
            >
              <Plus size={40} className="text-foreground/40" />
              <span className="mt-2 text-sm font-medium text-foreground/40">Add project</span>
            </div>
            {projects.map((p) => (
              <div key={p.id} className="group rounded-lg border border-border overflow-hidden bg-background">
                <Link href={`/projects/${p.slug}`}>
                  <img src={p.cover_image} alt={p.project_title} className="w-full h-48 object-cover" />
                </Link>
                <div className="p-4 flex justify-between items-start">
                  <h3 className="font-bold">{p.project_title}</h3>
                  <button onClick={() => removeProject(p.id)} className="text-red-500"><X size={16} /></button>
                </div>
              </div>
            ))}
          </div>

          {showAddForm && (
            <div className="fixed inset-0 bg-background/85 backdrop-blur-sm flex items-center justify-center p-6 z-[60]">
              <div className="bg-background border border-border rounded-lg p-6 w-full max-w-lg shadow-xl space-y-4">
                <h2 className="text-lg font-bold">New Project</h2>
                <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSaveProject(); }}>
                  <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Project title" className="w-full bg-background border border-border rounded px-3 py-2 text-foreground" />
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Description" className="w-full bg-background border border-border rounded px-3 py-2 text-foreground min-h-32" />
                  <input
                    type="file"
                    id="cover-upload"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && file.size > 200 * 1024 * 1024) return alert("File too large");
                      setCoverFile(file || null);
                    }}
                  />
                  <label htmlFor="cover-upload" className={`w-full flex items-center gap-2 border border-border rounded p-2 cursor-pointer ${coverFile ? 'bg-secondary/20' : 'hover:bg-border/10'}`}>
                    <Upload size={16} /> {coverFile ? coverFile.name : "Add Cover Image"}
                  </label>
                  <input
                    type="file"
                    id="media-upload"
                    className="hidden"
                    multiple
                    onChange={(e) => {
                      const files = Array.from(e.target.files || []);
                      if (files.some(f => f.size > 200 * 1024 * 1024)) return alert("One or more files too large");
                      setMediaFiles(files);
                    }}
                  />
                  <label htmlFor="media-upload" className={`w-full flex items-center gap-2 border border-border rounded p-2 cursor-pointer ${mediaFiles.length > 0 ? 'bg-secondary/20' : 'hover:bg-border/10'}`}>
                    <Upload size={16} /> {mediaFiles.length > 0 ? `${mediaFiles.length} files selected` : "Add related images/videos"}
                  </label>
                  <div className="flex gap-2 justify-end pt-2">
                    <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 hover:bg-border/10 rounded">Cancel</button>
                    <button type="submit" disabled={loading} className="px-4 py-2 bg-secondary text-secondary-foreground rounded disabled:opacity-50">
                      {loading ? "Saving..." : "Save project"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}