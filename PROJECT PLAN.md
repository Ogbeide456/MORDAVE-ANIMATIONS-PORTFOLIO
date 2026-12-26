# Project Plan: Client-Managed Portfolio Projects

## What I found

The portfolio runs on Next.js 16.5.3 with the App Router, React 19 and TypeScript. The Projects section in `components/PortfolioContent.tsx` is currently static: it has a heading and description, but no project list, data store, upload flow or admin access. The existing routes cover the fixed portfolio sections.

There is no database or authentication configured. `express` and `cors` are installed, but I could not find app code using them. The site uses local browser storage for theme and navigation state; that is not suitable for protecting an admin account.

## Recommended approach

Use **Supabase Auth, Postgres and Storage** with the existing Next.js app. This gives the client a private dashboard to manage projects while keeping the public portfolio backed by saved data. Supabase's SSR package supports cookie-based sessions in the Next.js App Router, and Row Level Security (RLS) policies enforce access at the database layer.

References:

- [Supabase SSR guide](https://supabase.com/docs/guides/auth/server-side)
- [Supabase RLS guidance](https://supabase.com/docs/guides/getting-started/the-supabase-way-to-build)

### Project data

Each project should have a database record for:

- Title and unique URL slug
- Short description and full project details
- Category, such as architecture or product visualization
- Cover image and optional gallery images
- Project date, display order and featured status
- Published or draft status

Store image files in Supabase Storage and keep their paths or URLs on the project record. Existing images in `public/` can be used as initial content. Future client uploads should go through the dashboard.

### Admin dashboard

Add a private `/mordaveadmin` area with:

- Sign-in page
- Project list with create, edit, publish/unpublish and delete actions
- Project form with image upload, preview and required-field validation
- Confirmation before deleting a project

The public Projects section should read published records from the database and render them as cards. A project detail page at `/projects/[slug]` can show the full description and gallery. The current `/projects` section remains the portfolio landing section.

### Security

- Create the client's admin account by invitation; do not expose public signup.
- Use email/password sign-in with MFA for the admin account. The email can be the login ID; a separate username adds little security.
- Verify the signed-in user and admin role on every server-side create, edit, upload and delete operation. Hiding dashboard links alone does not protect those operations. Next.js recommends authorization checks on Server Actions.
- Add RLS policies so unauthenticated visitors can read only published projects, while only the admin can change records.
- Keep Supabase secret/service keys on the server; never put them in `NEXT_PUBLIC_` environment variables or browser code. Supabase notes that service role keys bypass RLS.
- Restrict uploads to image types and a sensible file size, validate them server-side, and use unique filenames.
- Enable login rate limits and secure session cookies. MFA and rate limiting reduce risk; no system can promise that a site is impossible to hack.

References:

- [Next.js authentication guide](https://nextjs.org/docs/app/guides/authentication)
- [Supabase security guidance](https://supabase.com/docs/guides/getting-started/the-supabase-way-to-build)

### Build sequence

1. Confirm where the site will be hosted and create the Supabase project.
2. Define the projects table, image bucket and RLS policies.
3. Configure server-side Supabase clients and cookie-based auth for this Next.js version.
4. Build the admin sign-in and project management form.
5. Connect the public Projects section and add project detail pages.
6. Move the current portfolio images into project records, then verify admin and public access paths.

## Hosting note

Vercel is suggested in the README, but there is no deployment configuration confirming that the site is hosted there. If it is on Vercel, Vercel Blob is another valid image-storage option. Its public URLs are readable by anyone who has the URL, so it fits portfolio images intended to be public.

Reference: [Vercel Blob docs](https://vercel.com/docs/vercel-blob)

## Scope and assumptions

This plan does not change the code. The exact setup and cost depend on the client's hosting choice and expected image usage. The deployed site, hosting account and Supabase account were not inspected.
