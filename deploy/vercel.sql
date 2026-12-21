-- Add serverless-safe coordination without changing existing content, accounts or media.
begin;
alter table public.dahma_state add column if not exists version bigint not null default 0;
create or replace function public.dahma_bump_version() returns trigger
language plpgsql set search_path = '' as $$
begin new.version := old.version + 1; return new; end $$;
drop trigger if exists dahma_state_version on public.dahma_state;
create trigger dahma_state_version before update on public.dahma_state
for each row execute function public.dahma_bump_version();
create table if not exists public.dahma_sessions (
 token_hash text primary key,
 email text not null,
 role text not null check (role in ('creator','admin')),
 account_hash text not null,
 expires_at timestamptz not null
);
create table if not exists public.dahma_limits (
 bucket text primary key,
 hits integer not null,
 expires_at timestamptz not null
);
alter table public.dahma_sessions enable row level security;
alter table public.dahma_limits enable row level security;
revoke all on public.dahma_sessions,public.dahma_limits from public,anon,authenticated;
grant select,insert,update,delete on public.dahma_sessions,public.dahma_limits to service_role;
create or replace function public.dahma_take_limit(p_bucket text,p_limit integer,p_seconds integer) returns boolean
language plpgsql set search_path = '' as $$
declare n integer;
begin
 if p_limit < 1 or p_limit > 1000 or p_seconds < 1 or p_seconds > 86400 then return false; end if;
 insert into public.dahma_limits(bucket,hits,expires_at)
 values (p_bucket,1,now()+make_interval(secs=>p_seconds))
 on conflict(bucket) do update set
 hits=case when dahma_limits.expires_at<=now() then 1 else least(dahma_limits.hits+1,p_limit+1) end,
 expires_at=case when dahma_limits.expires_at<=now() then now()+make_interval(secs=>p_seconds) else dahma_limits.expires_at end
 returning hits into n;
 return n<=p_limit;
end $$;
revoke all on function public.dahma_take_limit(text,integer,integer) from public,anon,authenticated;
grant execute on function public.dahma_take_limit(text,integer,integer) to service_role;
commit;
