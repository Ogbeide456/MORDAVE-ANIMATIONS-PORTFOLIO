-- Create the projects table if it does not exist
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  cover_image text not null,
  project_title text not null,
  project_description text not null,
  related_images_and_videos text[] default '{}',
  slug text unique not null,
  created_at timestamptz not null default now()
);

alter table public.projects enable row level security;

-- RLS controls rows; grants allow these roles to reach the table.
grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;

-- Replace these named policies so rerunning the script won't fail
drop policy if exists "Allow public read access on projects" on public.projects;
drop policy if exists "Allow authenticated admin full access on projects" on public.projects;

create policy "Allow public read access on projects"
  on public.projects
  for select
  to anon, authenticated
  using (true);

create policy "Allow authenticated full access on projects"
  on public.projects
  for all
  to authenticated
  using (true)
  with check (true);

-- Create or update the bucket. A public bucket allows anyone with an
-- object's URL to download that object.
insert into storage.buckets (id, name, public)
values ('project-assets', 'project-assets', true)
on conflict (id) do update
set name = excluded.name,
    public = excluded.public;

-- Replace the named admin policies to make the script rerunnable.
drop policy if exists "Allow public read access on project-assets" on storage.objects;
drop policy if exists "Allow authenticated admin upload on project-assets" on storage.objects;
drop policy if exists "Allow authenticated admin delete on project-assets" on storage.objects;
drop policy if exists "Allow authenticated admin update on project-assets" on storage.objects;
drop policy if exists "Allow authenticated admin read on project-assets" on storage.objects;

-- Allow any authenticated user to manage project-assets
create policy "Allow authenticated read on project-assets"
  on storage.objects
  for select
  to authenticated
  using (bucket_id = 'project-assets');

create policy "Allow authenticated upload on project-assets"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'project-assets');

create policy "Allow authenticated update on project-assets"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'project-assets')
  with check (bucket_id = 'project-assets');

create policy "Allow authenticated delete on project-assets"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'project-assets');
