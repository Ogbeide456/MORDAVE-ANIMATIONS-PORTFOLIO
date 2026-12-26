"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Plus, User, LogOut } from "lucide-react";

export default function AdminDashboard() {
  const supabase = createClient();
  const router = useRouter();
  const [profileOpen, setProfileOpen] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  async function handleSignOut() {
    await supabase.auth.signOut();
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="p-6 flex justify-between items-center border-b border-foreground/10">
        <h1 className="text-xl font-bold tracking-tight">MORDAVE ADMIN</h1>
        <div className="relative">
          <button
            onClick={() => setProfileOpen(!profileOpen)}
            className="w-10 h-10 rounded-full bg-foreground/10 flex items-center justify-center"
          >
            <User size={20} />
          </button>
          {profileOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-background border border-foreground/10 rounded-md shadow-lg py-1 z-50">
              <button
                onClick={handleSignOut}
                className="w-full px-4 py-2 text-left flex items-center gap-2 hover:bg-foreground/5"
              >
                <LogOut size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div
            onClick={() => setShowAddForm(true)}
            className="aspect-video rounded-lg border-2 border-dashed border-foreground/20 flex flex-col items-center justify-center cursor-pointer hover:border-foreground/40 transition-colors"
          >
            <Plus size={40} className="text-foreground/40" />
            <span className="mt-2 text-sm font-medium text-foreground/40">Add project</span>
          </div>
        </div>

        {showAddForm && (
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center p-6 z-[60]">
            <div className="bg-background border border-foreground/10 rounded-lg p-6 w-full max-w-lg shadow-xl space-y-4">
              <h2 className="text-lg font-bold">New Project</h2>
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); setShowAddForm(false); }}>
                <input placeholder="Project title" className="w-full bg-background border border-foreground/20 rounded px-3 py-2" />
                <textarea placeholder="Description" className="w-full bg-background border border-foreground/20 rounded px-3 py-2 min-h-32" />
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 hover:bg-foreground/5 rounded">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-foreground text-background rounded">Save project</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
