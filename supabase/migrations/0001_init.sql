-- Dommer-Cup: schema, helper function, signup trigger
-- Run this in Supabase SQL editor on a fresh project.

set search_path = public;

-- referees: 1:1 with auth.users
create table if not exists public.referees (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text not null check (length(trim(full_name)) > 0),
  email         text not null,
  phone         text not null check (length(trim(phone)) > 0),
  address       text not null check (length(trim(address)) > 0),
  bank_account  text not null check (length(trim(bank_account)) > 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create unique index if not exists referees_email_key on public.referees (lower(email));

-- matches
create table if not exists public.matches (
  id           uuid primary key default gen_random_uuid(),
  referee_id   uuid not null references public.referees(id) on delete cascade,
  match_date   date not null,
  match_time   time not null,
  pitch        text not null check (length(trim(pitch)) > 0),
  fee_nok      numeric(10,2) not null check (fee_nok >= 0),
  status       text not null default 'submitted' check (status in ('submitted','approved','rejected')),
  admin_note   text,
  approved_at  timestamptz,
  approved_by  uuid references auth.users(id),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists matches_referee_idx on public.matches (referee_id);
create index if not exists matches_status_idx  on public.matches (status);
create index if not exists matches_date_idx    on public.matches (match_date);

-- admin allowlist
create table if not exists public.admin_emails (
  email      text primary key,
  created_at timestamptz not null default now()
);

-- updated_at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

drop trigger if exists trg_referees_updated on public.referees;
create trigger trg_referees_updated
  before update on public.referees
  for each row execute function public.set_updated_at();

drop trigger if exists trg_matches_updated on public.matches;
create trigger trg_matches_updated
  before update on public.matches
  for each row execute function public.set_updated_at();

-- is_admin: checks JWT email against admin_emails. SECURITY DEFINER so callers
-- don't need direct read access on admin_emails.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_emails a
    where lower(a.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- Auto-create referees row from signup metadata.
-- The client passes profile fields via supabase.auth.signUp({ ..., options: { data: {...} } }),
-- which lands in raw_user_meta_data.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  -- Only insert if all required profile fields were supplied.
  -- This prevents accidental empty rows from non-app signup paths.
  if coalesce(trim(meta->>'full_name'),'')    = '' then return new; end if;
  if coalesce(trim(meta->>'phone'),'')        = '' then return new; end if;
  if coalesce(trim(meta->>'address'),'')      = '' then return new; end if;
  if coalesce(trim(meta->>'bank_account'),'') = '' then return new; end if;

  insert into public.referees (id, email, full_name, phone, address, bank_account)
  values (
    new.id,
    new.email,
    meta->>'full_name',
    meta->>'phone',
    meta->>'address',
    meta->>'bank_account'
  )
  on conflict (id) do nothing;

  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
