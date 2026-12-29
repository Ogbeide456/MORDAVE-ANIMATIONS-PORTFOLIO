"use client"; // Mark as Client Component for state, file uploads, and Supabase browser calls

import { useCallback, useEffect, useRef, useState } from "react"; // Import React hooks
import { createClient } from "@/lib/supabase/client"; // Import browser Supabase client factory
import { useRouter } from "next/navigation"; // Import Next.js router for refreshing after sign-out
import { Plus, User, LogOut, X, Upload, ChevronDown, ExternalLink } from "lucide-react"; // Import UI icons
import { ThemeToggle } from "@/components/ThemeToggle"; // Import shared theme toggle button
import Link from "next/link"; // Import Next.js Link for navigation
import { usePaintLoader } from "@/components/PaintLoaderContext"; // Import hook to replay paint-ball splash on logo click
import { PROJECT_SOFTWARES, SOFTWARE_BY_NAME } from "@/lib/softwares"; // Import shared 8-software catalog and lookup map

interface ProjectRecord { // TypeScript shape of a row in public.projects
  id: string; // UUID primary key
  project_title: string; // Display title of the project
  project_description: string; // Main project description
  extra_description?: string | null; // Optional extra details shown under "More details"
  softwares_used?: string[] | null; // Array of selected software names
  cover_image: string; // Public URL of the cover image
  related_images_and_videos?: string[] | null; // Array of uploaded related image/video URLs
  slug: string; // URL-safe route identifier for /projects/[slug]
} // End ProjectRecord interface

function uniqueAssetPath(folder: string, filename: string) { // Build a collision-resistant storage object path
  return `${folder}/${Date.now()}-${filename}`; // Prefix filename with current millisecond timestamp
} // End uniqueAssetPath helper

export default function AdminDashboard() { // Export protected admin dashboard (/mordaveadmin)
  const supabase = createClient(); // Initialize browser Supabase client
  const router = useRouter(); // Initialize Next.js router
  const [profileOpen, setProfileOpen] = useState(false); // Track profile dropdown visibility
  const [showAddForm, setShowAddForm] = useState(false); // Track New Project dialog visibility
  const [projects, setProjects] = useState<ProjectRecord[]>([]); // List of saved projects from Supabase
  const [loading, setLoading] = useState(false); // Track active upload/save operation

  const { triggerLoader } = usePaintLoader(); // Get paint-ball replay trigger from context
  const goHome = (e: React.MouseEvent) => { // Handle clicking the MORDAVE header logo
    triggerLoader(); // Replay splash animation
    if (window.location.pathname === "/") { // Reload if already on home route
      e.preventDefault(); // Prevent redundant Link navigation
      window.location.reload(); // Refresh page
    } // End home path check
  }; // End goHome handler

  // Form states
  const [title, setTitle] = useState(""); // Project title input state
  const [description, setDescription] = useState(""); // Main project description state
  const [extraDescription, setExtraDescription] = useState(""); // Extra description input state
  const [selectedSoftwares, setSelectedSoftwares] = useState<string[]>([]); // Selected software names state
  const [softwaresOpen, setSoftwaresOpen] = useState(false); // Track software checkbox dropdown open state
  const [coverFile, setCoverFile] = useState<File | null>(null); // Selected cover image file
  const [mediaFiles, setMediaFiles] = useState<File[]>([]); // Selected related image/video files
  const softwaresDropdownRef = useRef<HTMLDivElement>(null); // Ref for outside-click closing of dropdown

  const fetchProjects = useCallback(async () => { // Refresh project list from Supabase
    const { data, error } = await supabase // Query public.projects table
      .from("projects") // Target projects table
      .select("*") // Fetch all columns
      .order("created_at", { ascending: false }); // Show newest projects first
    if (error) { // Log query errors without crashing UI
      console.error("Failed to fetch projects:", error.message); // Print Supabase error message
      return; // Leave existing list unchanged
    } // End error check
    setProjects((data as ProjectRecord[]) || []); // Store fetched projects in state
  }, [supabase]); // Recreate callback only if client changes

  useEffect(() => { // Fetch initial projects when dashboard mounts
    let active = true; // Cancellation guard to avoid setState after unmount
    supabase // Query public.projects
      .from("projects") // Target projects table
      .select("*") // Select all columns
      .order("created_at", { ascending: false }) // Sort newest first
      .then(({ data, error }) => { // Handle query result asynchronously
        if (!active) return; // Skip update if component unmounted
        if (error) { // Log fetch error
          console.error("Failed to fetch projects:", error.message); // Print error details
          return; // Stop without overwriting state
        } // End error guard
        setProjects((data as ProjectRecord[]) || []); // Populate projects state
      }); // End promise handler
    return () => { // Cleanup on unmount
      active = false; // Mark effect as inactive
    }; // End cleanup
  }, [supabase]); // Run when client reference initializes

  useEffect(() => { // Close software dropdown on outside click or Escape key
    if (!softwaresOpen) return; // Attach listeners only while dropdown is open
    const onPointerDown = (event: MouseEvent) => { // Handle clicks anywhere on document
      if ( // Close if click happened outside dropdown container
        softwaresDropdownRef.current && // Ref exists
        !softwaresDropdownRef.current.contains(event.target as Node) // Click target is outside
      ) { // End outside check
        setSoftwaresOpen(false); // Collapse dropdown
      } // End if
    }; // End onPointerDown
    const onKeyDown = (event: KeyboardEvent) => { // Handle keyboard shortcuts
      if (event.key === "Escape") setSoftwaresOpen(false); // Close dropdown on Escape
    }; // End onKeyDown
    document.addEventListener("mousedown", onPointerDown); // Subscribe to pointer events
    document.addEventListener("keydown", onKeyDown); // Subscribe to keyboard events
    return () => { // Clean up listeners on close/unmount
      document.removeEventListener("mousedown", onPointerDown); // Remove pointer listener
      document.removeEventListener("keydown", onKeyDown); // Remove keyboard listener
    }; // End cleanup
  }, [softwaresOpen]); // Re-run when dropdown open state toggles

  function resetForm() { // Clear every field inside the Add Project dialog
    setTitle(""); // Reset title
    setDescription(""); // Reset main description
    setExtraDescription(""); // Reset extra description
    setSelectedSoftwares([]); // Clear selected softwares
    setSoftwaresOpen(false); // Collapse software dropdown
    setCoverFile(null); // Clear cover image file
    setMediaFiles([]); // Clear related media files
  } // End resetForm

  function toggleSoftware(name: string) { // Add or remove a software name from selectedSoftwares
    setSelectedSoftwares((prev) => // Update based on previous selection
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name], // Toggle inclusion
    ); // End setSelectedSoftwares
  } // End toggleSoftware

  async function handleSignOut() { // Sign out current admin user
    await supabase.auth.signOut(); // Clear Supabase Auth session
    router.refresh(); // Re-run middleware to redirect to sign-in
  } // End handleSignOut

  async function removeProject(id: string) { // Delete a project row by UUID
    const { error } = await supabase.from("projects").delete().eq("id", id); // Execute delete query
    if (error) { // Surface delete failure to admin
      alert("Error deleting project: " + error.message); // Show error dialog
      return; // Skip refresh if delete failed
    } // End error check
    fetchProjects(); // Reload updated project list
  } // End removeProject

  async function handleSaveProject() { // Upload media assets and insert new project into Supabase
    const trimmedTitle = title.trim(); // Remove stray spaces from title
    if (!coverFile || !trimmedTitle) return alert("Title and Cover Image are required"); // Enforce required fields

    const slug = trimmedTitle // Build clean URL-safe slug from title
      .toLowerCase() // Lowercase characters
      .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric runs with hyphens
      .replace(/^-|-$/g, ""); // Trim leading/trailing hyphens
    if (!slug) return alert("Please enter a valid project title"); // Reject empty slug

    setLoading(true); // Disable Save button while uploading
    try { // Wrap storage uploads and database insert
      const { data: coverData, error: coverError } = await supabase.storage // Upload cover image
        .from("project-assets") // Target public storage bucket
        .upload(uniqueAssetPath("covers", coverFile.name), coverFile); // Store under covers/
      if (coverError) throw coverError; // Abort if cover upload fails

      const { data: { publicUrl: coverUrl } } = supabase.storage // Retrieve public cover URL
        .from("project-assets") // Target bucket
        .getPublicUrl(coverData.path); // Build public CDN URL

      const mediaUrls = await Promise.all( // Upload all optional related images/videos in parallel
        mediaFiles.map(async (file) => { // Upload each individual file
          const { data, error } = await supabase.storage // Execute upload
            .from("project-assets") // Target bucket
            .upload(uniqueAssetPath("media", file.name), file); // Store under media/
          if (error) throw error; // Abort if any file fails
          return supabase.storage.from("project-assets").getPublicUrl(data.path).data.publicUrl; // Return URL
        }), // End file map
      ); // End Promise.all

      const { error: insertError } = await supabase.from("projects").insert({ // Insert new project row
        project_title: trimmedTitle, // Title column
        project_description: description.trim(), // Main description column
        extra_description: extraDescription.trim() || null, // Optional extra_description column
        softwares_used: selectedSoftwares, // Multi-select softwares_used text[] column
        cover_image: coverUrl, // Cover image public URL
        related_images_and_videos: mediaUrls, // Array of related media URLs
        slug, // Unique route slug for /projects/[slug]
      }); // End insert payload
      if (insertError) throw insertError; // Surface DB errors instead of failing silently

      setShowAddForm(false); // Close Add Project modal
      resetForm(); // Reset form fields for next entry
      fetchProjects(); // Refresh dashboard cards
    } catch (e) { // Handle any upload or database failure
      alert("Error saving project: " + (e as Error).message); // Display readable error message
    } finally { // Always restore button state
      setLoading(false); // Re-enable Save button
    } // End try/catch/finally
  } // End handleSaveProject

  return ( // Render the admin dashboard UI
    <> {/* React fragment wrapper */}
      <div className="min-h-screen bg-background text-foreground"> {/* Full-height themed shell */}
        <header className="p-6 flex justify-between items-center border-b border-border"> {/* Admin header bar */}
          <Link href="/" className="text-xl font-bold tracking-tight" onClick={goHome}>MORDAVE</Link> {/* Logo link */}
          <div className="flex items-center gap-4"> {/* Right header controls */}
            <ThemeToggle /> {/* Light/dark theme switcher */}
            <div className="relative"> {/* Profile dropdown anchor */}
              <button // Account menu trigger button
                type="button" // Avoid form submission
                onClick={() => setProfileOpen(!profileOpen)} // Toggle dropdown visibility
                aria-label="Account menu" // Accessible label
                className="w-10 h-10 rounded-full bg-border/20 flex items-center justify-center hover:bg-border/40 transition-colors" // Circular avatar button
              > {/* End button opening tag */}
                <User size={20} /> {/* User icon */}
              </button> {/* Close button */}
              {profileOpen && ( // Conditionally render account dropdown menu
                <div className="absolute right-0 mt-2 w-48 bg-background border border-border rounded-md shadow-lg py-1 z-50"> {/* Dropdown panel */}
                  <button // Sign out action button
                    type="button" // Standard button
                    onClick={handleSignOut} // Log out admin user
                    className="w-full px-4 py-2 text-left flex items-center gap-2 hover:bg-border/10" // Row styling
                  > {/* End button opening tag */}
                    <LogOut size={16} /> Sign out {/* Icon and label */}
                  </button> {/* Close sign out button */}
                </div> // Close dropdown
              )} {/* End profileOpen guard */}
            </div> {/* Close relative container */}
          </div> {/* Close header controls */}
        </header> {/* Close header */}

        <main className="p-6"> {/* Dashboard main content area */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"> {/* Responsive projects grid */}
            <div // Dashed card button to open Add Project dialog
              onClick={() => setShowAddForm(true)} // Open modal on click
              className="aspect-video rounded-lg border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-secondary transition-colors" // Dashed card style
            > {/* End div opening tag */}
              <Plus size={40} className="text-foreground/40" /> {/* Plus icon */}
              <span className="mt-2 text-sm font-medium text-foreground/40">Add project</span> {/* Action label */}
            </div> {/* Close Add project tile */}
            {projects.map((p) => ( // Render card for each saved project
              <div key={p.id} className="group rounded-lg border border-border overflow-hidden bg-background flex flex-col"> {/* Card container */}
                <Link href={`/projects/${p.slug}`}> {/* Clickable cover linking to project route */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.cover_image} alt={p.project_title} className="w-full h-48 object-cover" /> {/* Cover preview */}
                </Link> {/* Close cover Link */}
                <div className="p-4 flex-1 flex flex-col gap-3"> {/* Card body */}
                  <div className="flex justify-between items-start gap-2"> {/* Title and delete button row */}
                    <h3 className="font-bold">{p.project_title}</h3> {/* Project title */}
                    <button // Delete project icon button
                      type="button" // Avoid form submit
                      onClick={() => removeProject(p.id)} // Remove project from Supabase
                      aria-label={`Delete ${p.project_title}`} // Accessible delete label
                      className="text-red-500 shrink-0" // Red icon styling
                    > {/* End button opening tag */}
                      <X size={16} /> {/* Delete X icon */}
                    </button> {/* Close delete button */}
                  </div> {/* Close title row */}
                  {p.project_description && ( // Show clamped main description when available
                    <p className="text-sm text-foreground/70 line-clamp-3 leading-relaxed"> {/* Description text */}
                      {p.project_description} {/* Main description value */}
                    </p> // Close description paragraph
                  )} {/* End description check */}
                  <Link // Button opening the project's dedicated detail page
                    href={`/projects/${p.slug}`} // Route URL
                    className="project-view-btn mt-auto" // Shared View Project button style
                    aria-label={`View ${p.project_title} details`} // Accessible label
                  > {/* End Link opening tag */}
                    <ExternalLink size={15} aria-hidden="true" className="project-view-icon" /> {/* External link icon */}
                    <span>View Project</span> {/* Button label */}
                  </Link> {/* Close View Project link */}
                </div> {/* Close card body */}
              </div> // Close project card
            ))} {/* End projects map */}
          </div> {/* Close grid */}

          {showAddForm && ( // Conditionally render Add Project modal dialog
            <div className="fixed inset-0 bg-background/85 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 z-[60]"> {/* Full-screen modal backdrop */}
              <div className="bg-background border border-border rounded-lg p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl space-y-4"> {/* Scrollable modal box */}
                <h2 className="text-lg font-bold">New Project</h2> {/* Modal title */}
                <form // New project creation form
                  className="space-y-4" // Vertical spacing between fields
                  onSubmit={(e) => { // Handle save submission
                    e.preventDefault(); // Prevent page reload
                    handleSaveProject(); // Upload files and save to Supabase
                  }} // End onSubmit
                > {/* End form opening tag */}
                  <div className="space-y-1.5"> {/* Project title field group */}
                    <label htmlFor="project-title" className="block text-sm font-medium"> {/* Field label */}
                      Project title {/* Visible label text */}
                    </label> {/* Close label */}
                    <input // Title text input
                      id="project-title" // Connects to label
                      required // Enforce required title
                      value={title} // Controlled value
                      onChange={(e) => setTitle(e.target.value)} // Update title state
                      placeholder="Project title" // Placeholder text
                      className="w-full bg-background border border-border rounded px-3 py-2 text-foreground" // Styling
                    /> {/* End title input */}
                  </div> {/* Close title group */}

                  <div className="space-y-1.5"> {/* Main description field group */}
                    <label htmlFor="project-description" className="block text-sm font-medium"> {/* Field label */}
                      Description {/* Visible label text */}
                    </label> {/* Close label */}
                    <textarea // Main description textarea
                      id="project-description" // Connects to label
                      value={description} // Controlled value
                      onChange={(e) => setDescription(e.target.value)} // Update description state
                      placeholder="Description" // Placeholder text
                      className="w-full bg-background border border-border rounded px-3 py-2 text-foreground min-h-24" // Styling
                    /> {/* End textarea */}
                  </div> {/* Close description group */}

                  <div className="space-y-1.5"> {/* Extra description field group */}
                    <label htmlFor="extra-description" className="block text-sm font-medium"> {/* Field label */}
                      Extra description {/* Visible label text */}
                    </label> {/* Close label */}
                    <textarea // Extra description textarea
                      id="extra-description" // Connects to label
                      value={extraDescription} // Controlled value
                      onChange={(e) => setExtraDescription(e.target.value)} // Update extraDescription state
                      placeholder="Add extra details about the project" // Placeholder text
                      className="w-full bg-background border border-border rounded px-3 py-2 text-foreground min-h-24" // Styling
                    /> {/* End textarea */}
                  </div> {/* Close extra description group */}

                  <div className="space-y-1.5" ref={softwaresDropdownRef}> {/* Multi-select softwares dropdown */}
                    <span className="block text-sm font-medium" id="softwares-used-label"> {/* Field label */}
                      Softwares used in building this project {/* Label text */}
                    </span> {/* Close label span */}
                    <div className="relative"> {/* Dropdown wrapper */}
                      <button // Toggle button showing selected software chips
                        type="button" // Prevent form submit
                        aria-labelledby="softwares-used-label" // Accessible label link
                        aria-haspopup="listbox" // Announce popup listbox
                        aria-expanded={softwaresOpen} // Announce open/closed state
                        onClick={() => setSoftwaresOpen((open) => !open)} // Toggle dropdown list
                        className="w-full flex items-center justify-between gap-2 bg-background border border-border rounded px-3 py-2 text-left text-foreground hover:bg-border/10 transition-colors" // Trigger styling
                      > {/* End button opening tag */}
                        <span className="flex flex-wrap items-center gap-1.5 min-w-0"> {/* Selected chips or placeholder */}
                          {selectedSoftwares.length === 0 ? ( // Show prompt when nothing selected
                            <span className="text-foreground/55 text-sm">Select softwares...</span> // Empty prompt
                          ) : ( // Otherwise show selected chips with icons
                            selectedSoftwares.map((name) => { // Render each selected software chip
                              const sw = SOFTWARE_BY_NAME.get(name); // Look up SVG metadata
                              return ( // Return chip JSX
                                <span // Pill badge
                                  key={name} // Unique key
                                  className="inline-flex items-center gap-1.5 px-2 py-0.5 text-xs rounded-full border border-border bg-secondary/15" // Chip styling
                                > {/* End span opening tag */}
                                  {sw && ( // Show icon if available
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img // Software SVG icon
                                      src={sw.icon} // Icon path
                                      alt="" // Decorative inside chip
                                      aria-hidden="true" // Hide from screen reader
                                      className={`w-3.5 h-3.5 object-contain${sw.invertDark ? " software-icon-dark-invert" : ""}`} // Invert monochrome icons in dark mode
                                    /> // End img
                                  )} {/* End icon guard */}
                                  <span>{name}</span> {/* Software name */}
                                </span> // Close chip
                              ); // End map return
                            }) // End selectedSoftwares map
                          )} {/* End conditional */}
                        </span> {/* Close chips span */}
                        <ChevronDown // Rotating chevron indicator
                          size={16} // Icon size
                          className={`shrink-0 transition-transform ${softwaresOpen ? "rotate-180" : ""}`} // Flip when open
                        /> {/* End ChevronDown */}
                      </button> {/* Close trigger button */}

                      {softwaresOpen && ( // Render expandable multi-select checkbox list
                        <div // Checkbox options container
                          role="listbox" // ARIA listbox role
                          aria-multiselectable="true" // Allow multiple checkboxes
                          aria-labelledby="softwares-used-label" // Link label
                          className="mt-1.5 max-h-60 overflow-y-auto bg-background border border-border rounded-md shadow-lg p-1.5 space-y-1" // Scrollable list styling
                        > {/* End div opening tag */}
                          {PROJECT_SOFTWARES.map((sw) => { // Render checkbox row for each of 8 softwares
                            const checked = selectedSoftwares.includes(sw.name); // Check if selected
                            const checkboxId = `sw-${sw.name.toLowerCase().replace(/\s+/g, "-")}`; // Safe HTML id
                            return ( // Return selectable row
                              <label // Clickable row toggling checkbox
                                key={sw.name} // Unique key
                                htmlFor={checkboxId} // Connect to checkbox
                                className={`flex items-center gap-3 px-2.5 py-2 rounded cursor-pointer transition-colors ${ // Row base styling
                                  checked ? "bg-secondary/15" : "hover:bg-border/10" // Highlight checked row
                                }`} // End className
                              > {/* End label opening tag */}
                                <input // Multi-select checkbox input
                                  id={checkboxId} // Match label htmlFor
                                  type="checkbox" // Checkbox input type
                                  checked={checked} // Controlled checked state
                                  onChange={() => toggleSoftware(sw.name)} // Toggle software selection
                                  className="w-4 h-4 accent-secondary shrink-0" // Accent-colored checkbox
                                /> {/* End checkbox */}
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img // Software standard SVG icon
                                  src={sw.icon} // Icon file path
                                  alt="" // Decorative beside visible label
                                  aria-hidden="true" // Hide redundant image
                                  className={`w-5 h-5 object-contain shrink-0${sw.invertDark ? " software-icon-dark-invert" : ""}`} // Invert in dark mode when needed
                                /> {/* End icon img */}
                                <span className="text-sm font-medium">{sw.name}</span> {/* Software name label */}
                              </label> // Close label row
                            ); // End map return
                          })} {/* End PROJECT_SOFTWARES map */}
                        </div> // Close options list
                      )} {/* End softwaresOpen guard */}
                    </div> {/* Close dropdown wrapper */}
                  </div> {/* Close softwares field group */}

                  <input // Hidden file input for required cover image
                    type="file" // File picker input
                    id="cover-upload" // Connected to label below
                    className="hidden" // Hide native input UI
                    accept="image/*" // Restrict to image files
                    onChange={(e) => { // Validate and store selected file
                      const file = e.target.files?.[0]; // Read first selected file
                      if (file && file.size > 200 * 1024 * 1024) return alert("File too large"); // Enforce 200MB limit
                      setCoverFile(file || null); // Save file in state
                    }} // End onChange
                  /> {/* End cover input */}
                  <label // Styled upload trigger for cover image
                    htmlFor="cover-upload" // Trigger hidden cover input
                    className={`w-full flex items-center gap-2 border border-border rounded p-2 cursor-pointer ${coverFile ? "bg-secondary/20" : "hover:bg-border/10"}`} // Visual feedback when chosen
                  > {/* End label opening tag */}
                    <Upload size={16} /> {coverFile ? coverFile.name : "Add Cover Image"} {/* Show filename or prompt */}
                  </label> {/* Close cover label */}

                  <input // Hidden multi-file input for optional related media
                    type="file" // File picker input
                    id="media-upload" // Connected to label below
                    className="hidden" // Hide native input UI
                    multiple // Allow selecting multiple images/videos
                    onChange={(e) => { // Validate and store selected files
                      const files = Array.from(e.target.files || []); // Convert FileList to array
                      if (files.some((f) => f.size > 200 * 1024 * 1024)) { // Enforce 200MB per-file limit
                        return alert("One or more files too large"); // Show size warning
                      } // End size check
                      setMediaFiles(files); // Save array of files
                    }} // End onChange
                  /> {/* End media input */}
                  <label // Styled upload trigger for related media
                    htmlFor="media-upload" // Trigger hidden media input
                    className={`w-full flex items-center gap-2 border border-border rounded p-2 cursor-pointer ${mediaFiles.length > 0 ? "bg-secondary/20" : "hover:bg-border/10"}`} // Highlight when selected
                  > {/* End label opening tag */}
                    <Upload size={16} />{" "} {/* Upload icon */}
                    {mediaFiles.length > 0 ? `${mediaFiles.length} files selected` : "Add related images/videos"} {/* Show count or prompt */}
                  </label> {/* Close media label */}

                  <div className="flex gap-2 justify-end pt-2"> {/* Modal action buttons row */}
                    <button // Cancel button closing and resetting modal
                      type="button" // Do not submit form
                      onClick={() => { // Close dialog and clear form inputs
                        setShowAddForm(false); // Hide modal
                        resetForm(); // Clear state
                      }} // End onClick
                      className="px-4 py-2 hover:bg-border/10 rounded" // Cancel styling
                    > {/* End button opening tag */}
                      Cancel {/* Button text */}
                    </button> {/* Close Cancel button */}
                    <button // Primary Save button submitting form
                      type="submit" // Trigger form onSubmit
                      disabled={loading} // Disable while uploading
                      className="px-4 py-2 bg-secondary text-secondary-foreground rounded disabled:opacity-50" // Save styling
                    > {/* End button opening tag */}
                      {loading ? "Saving..." : "Save project"} {/* Dynamic saving indicator */}
                    </button> {/* Close Save button */}
                  </div> {/* Close buttons row */}
                </form> {/* Close form */}
              </div> {/* Close modal box */}
            </div> // Close modal backdrop
          )} {/* End showAddForm guard */}
        </main> {/* Close main */}
      </div> {/* Close shell */}
    </> // Close fragment
  ); // End return statement
} // End AdminDashboard component
