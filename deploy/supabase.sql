-- Run in the SQL editor of a NEW dedicated Supabase Free project.
-- The browser receives no credentials to this table; only the backend service role can access it.
create table if not exists public.dahma_state (
  kind text primary key,
  payload jsonb not null
);
alter table public.dahma_state enable row level security;
revoke all on table public.dahma_state from anon, authenticated;
grant select, insert, update, delete on table public.dahma_state to service_role;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('dahma-media','dahma-media',true,47185920,array['image/jpeg','image/png','image/webp','video/mp4','video/webm'])
on conflict(id) do update set public=true,file_size_limit=47185920,allowed_mime_types=excluded.allowed_mime_types;
-- Bucket files are public for site visitors; uploads are server-only and must not contain private customer information.
