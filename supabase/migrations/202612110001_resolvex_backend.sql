-- Additive ResolveX backend tables and policies.
-- Apply only after confirming the existing public.profiles and public.complaints
-- columns documented in the repository. This migration does not drop or rewrite
-- existing records.

create table if not exists public.complaint_comments (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table if not exists public.complaint_status_history (
  id uuid primary key default gen_random_uuid(),
  complaint_id uuid not null references public.complaints(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  old_status text,
  new_status text not null,
  detail text,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  complaint_id uuid references public.complaints(id) on delete cascade,
  title text not null,
  detail text not null default '',
  type text not null default 'status',
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists complaint_comments_complaint_created_idx
  on public.complaint_comments (complaint_id, created_at desc);
create index if not exists complaint_status_history_complaint_created_idx
  on public.complaint_status_history (complaint_id, created_at asc);
create index if not exists notifications_user_created_idx
  on public.notifications (user_id, created_at desc);

-- Keep the existing core tables protected and ensure the browser client has only
-- owner access for reporters and role-gated access for staff/admin.
alter table public.profiles enable row level security;
alter table public.complaints enable row level security;
create policy "users read own profile row"
  on public.profiles for select to authenticated using (id = auth.uid());
create policy "users read own complaints"
  on public.complaints for select to authenticated using (user_id = auth.uid());
create policy "users create own complaints"
  on public.complaints for insert to authenticated with check (user_id = auth.uid());
create policy "staff read all complaints"
  on public.complaints for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff', 'admin')));
create policy "staff update complaints"
  on public.complaints for update to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff', 'admin')))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff', 'admin')));
grant select, insert on public.complaints to authenticated;
revoke update on public.complaints from authenticated;
grant update (status, department) on public.complaints to authenticated;
grant select on public.profiles to authenticated;

alter table public.complaint_comments enable row level security;
alter table public.complaint_status_history enable row level security;
alter table public.notifications enable row level security;

-- A reporter can see/comment on their own complaint. Staff/admin may see all.
create policy "complaint comments readable by reporter and staff"
  on public.complaint_comments for select to authenticated
  using (
    exists (select 1 from public.complaints c where c.id = complaint_id and c.user_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff', 'admin'))
  );
create policy "reporter can add own complaint comments"
  on public.complaint_comments for insert to authenticated
  with check (
    author_id = auth.uid()
    and exists (select 1 from public.complaints c where c.id = complaint_id and c.user_id = auth.uid())
  );
create policy "staff can add complaint comments"
  on public.complaint_comments for insert to authenticated
  with check (
    author_id = auth.uid()
    and exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff', 'admin'))
  );

create or replace function public.resolvex_on_complaint_comment()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  reporter_id uuid;
  code text;
begin
  select c.user_id, c.ticket_code into reporter_id, code
  from public.complaints c where c.id = new.complaint_id;
  if reporter_id is not null and reporter_id <> new.author_id then
    insert into public.notifications (user_id, complaint_id, title, detail, type)
    values (reporter_id, new.complaint_id, 'New complaint update',
      coalesce(code, new.complaint_id::text) || ' received a new comment', 'comment');
  end if;
  return new;
end;
$$;
drop trigger if exists resolvex_complaint_comment on public.complaint_comments;
create trigger resolvex_complaint_comment
  after insert on public.complaint_comments
  for each row execute function public.resolvex_on_complaint_comment();

create policy "complaint history readable by reporter and staff"
  on public.complaint_status_history for select to authenticated
  using (
    exists (select 1 from public.complaints c where c.id = complaint_id and c.user_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff', 'admin'))
  );
create policy "users can read own notifications"
  on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "users can update own notification read state"
  on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
revoke all on public.complaint_comments, public.complaint_status_history, public.notifications from anon, authenticated;
grant select, insert on public.complaint_comments to authenticated;
grant select on public.complaint_status_history to authenticated;
grant select on public.notifications to authenticated;
revoke update on public.notifications from authenticated;
grant update (read) on public.notifications to authenticated;

-- Generate a user notification when staff changes a complaint status.
create or replace function public.resolvex_on_complaint_status_change()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if old.status is distinct from new.status then
    insert into public.complaint_status_history (complaint_id, actor_id, old_status, new_status)
    values (new.id, auth.uid(), old.status, new.status);
    insert into public.notifications (user_id, complaint_id, title, detail, type)
    values (new.user_id, new.id, 'Complaint status updated',
      coalesce(new.ticket_code, new.id::text) || ' is now ' || new.status, 'status');
  end if;
  return new;
end;
$$;

drop trigger if exists resolvex_complaint_status_change on public.complaints;
create trigger resolvex_complaint_status_change
  after update of status on public.complaints
  for each row execute function public.resolvex_on_complaint_status_change();

-- Private image bucket. Object names use <auth.uid()>/<complaint UUID>/<filename>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('complaint-attachments', 'complaint-attachments', false, 10485760,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

create policy "reporters and staff can read complaint attachments"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'complaint-attachments'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role in ('staff', 'admin'))
    )
  );
create policy "users upload attachments under own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'complaint-attachments'
    and (storage.foldername(name))[1] = auth.uid()::text
    and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp')
  );

