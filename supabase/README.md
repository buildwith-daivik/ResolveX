# ResolveX Supabase setup

Apply `migrations/202612110001_resolvex_backend.sql` once in the Supabase SQL editor (or with the Supabase CLI) after checking the existing schema described below. Inspect existing policies first: PostgreSQL combines permissive policies with OR, so remove or tighten any existing broad policies that grant access beyond the intended roles. The migration only adds tables, indexes, RLS policies, triggers, and a private storage bucket; it does not delete existing records.

## Existing schema assumptions to verify first

The frontend already relies on:

- `public.profiles`: `id` referencing `auth.users.id`, and `role` containing `user`, `staff`, or `admin`.
- `public.complaints`: UUID `id`, `user_id`, `ticket_code`, `title`, `description`, `category`, `department`, `location`, `status`, `priority`, `ai_summary`, `ai_confidence`, JSON-compatible `attachments`, and `created_at`.
- Complaint status values include `Open`, `In progress`, `Resolved`, and optionally `Rejected`.

There is no schema/migration in this repository to verify these assumptions against your live database. Check them before running the migration; it will fail safely if a referenced relation/column/type is missing. Keep RLS enabled. Ensure the existing `profiles` provisioning flow creates one profile row per new auth user and assigns the default role server-side. Do not allow sign-up metadata to set `role`.

## What the migration adds

- `complaint_comments` and `complaint_status_history` tables with reporter/staff access policies.
- `notifications` with per-user read state and policies.
- A trigger that records staff status changes and creates a notification for the complaint owner.
- RLS policies for own profile reads, own complaint reads/inserts, and staff/admin complaint reads/updates.
- A private `complaint-attachments` bucket restricted to JPEG, PNG, and WebP files up to 10 MiB, with authenticated object policies.

Staff/admin access depends on `profiles.role`; the current client only submits status and department changes. A staff directory or assignee column is not present in the repository schema, so staff assignment has intentionally not been implemented.

## App configuration

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the app environment. The browser must use only the anon/publishable key; never put a service-role key in a `VITE_` variable. Configure the allowed Auth redirect URLs in Supabase for the deployed app and local development origins.

The app stores profile edits in the authenticated user's `user_metadata`, so each user can only change their own profile attributes. Authorization roles continue to come from `public.profiles`.
