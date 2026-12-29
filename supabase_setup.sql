-- Create the projects table if it does not exist
create table if not exists public.projects ( -- Define the main portfolio projects table in the public schema
  id uuid primary key default gen_random_uuid(), -- Auto-generated unique UUID primary key
  cover_image text not null, -- Public URL of the required project cover image
  project_title text not null, -- Display title of the project
  project_description text not null, -- Main description text shown on cards and detail page
  extra_description text, -- Optional extended project details shown under "More details"
  softwares_used text[] not null default '{}', -- Array of software names used to build the project
  related_images_and_videos text[] default '{}', -- Array of additional image/video public URLs
  slug text unique not null, -- Unique URL-safe slug used in /projects/[slug]
  created_at timestamptz not null default now() -- Creation timestamp with time zone
); -- End create table statement

-- Safe migration for existing projects tables
alter table public.projects -- Alter existing projects table idempotently
  add column if not exists extra_description text, -- Add extra_description column if missing
  add column if not exists softwares_used text[] not null default '{}'; -- Add softwares_used array column if missing

alter table public.projects enable row level security; -- Enable Row Level Security to protect writes

-- RLS controls rows; grants allow these roles to reach the table.
grant select on public.projects to anon, authenticated; -- Allow public and signed-in users to read projects
grant insert, update, delete on public.projects to authenticated; -- Allow signed-in admins to modify projects

-- Replace these named policies so rerunning the script won't fail
drop policy if exists "Allow public read access on projects" on public.projects; -- Remove old read policy if present
drop policy if exists "Allow authenticated admin full access on projects" on public.projects; -- Remove old admin policy if present

create policy "Allow public read access on projects" -- Create public read policy
  on public.projects -- Target projects table
  for select -- Apply only to SELECT queries
  to anon, authenticated -- Apply to anonymous visitors and logged-in users
  using (true); -- Permit reading all project rows

create policy "Allow authenticated full access on projects" -- Create admin full-access policy
  on public.projects -- Target projects table
  for all -- Apply to SELECT, INSERT, UPDATE, and DELETE
  to authenticated -- Restrict to signed-in users
  using (true) -- Permit access to existing rows
  with check (true); -- Permit inserting/updating any valid row

-- Create or update the bucket. A public bucket allows anyone with an
-- object's URL to download that object.
insert into storage.buckets (id, name, public) -- Insert or update the storage bucket metadata
values ('project-assets', 'project-assets', true) -- Create public bucket named project-assets
on conflict (id) do update -- Handle rerun when bucket already exists
set name = excluded.name, -- Keep bucket name in sync
    public = excluded.public; -- Ensure bucket remains public

-- Replace the named admin policies to make the script rerunnable.
drop policy if exists "Allow public read access on project-assets" on storage.objects; -- Drop old public read policy
drop policy if exists "Allow authenticated admin upload on project-assets" on storage.objects; -- Drop old upload policy
drop policy if exists "Allow authenticated admin delete on project-assets" on storage.objects; -- Drop old delete policy
drop policy if exists "Allow authenticated admin update on project-assets" on storage.objects; -- Drop old update policy
drop policy if exists "Allow authenticated admin read on project-assets" on storage.objects; -- Drop old read policy

-- Allow any authenticated user to manage project-assets
create policy "Allow authenticated read on project-assets" -- Allow signed-in admins to list/read bucket objects
  on storage.objects -- Target Supabase Storage objects table
  for select -- Apply to SELECT
  to authenticated -- Only authenticated users
  using (bucket_id = 'project-assets'); -- Scope to project-assets bucket

create policy "Allow authenticated upload on project-assets" -- Allow signed-in admins to upload files
  on storage.objects -- Target storage objects table
  for insert -- Apply to INSERT (file upload)
  to authenticated -- Only authenticated users
  with check (bucket_id = 'project-assets'); -- Scope uploads to project-assets bucket

create policy "Allow authenticated update on project-assets" -- Allow signed-in admins to overwrite/update files
  on storage.objects -- Target storage objects table
  for update -- Apply to UPDATE
  to authenticated -- Only authenticated users
  using (bucket_id = 'project-assets') -- Scope existing objects
  with check (bucket_id = 'project-assets'); -- Scope updated objects

create policy "Allow authenticated delete on project-assets" -- Allow signed-in admins to delete uploaded files
  on storage.objects -- Target storage objects table
  for delete -- Apply to DELETE
  to authenticated -- Only authenticated users
  using (bucket_id = 'project-assets'); -- Scope deletes to project-assets bucket
