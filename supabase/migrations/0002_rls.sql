-- Dommer-Cup: Row-Level Security policies
-- Run AFTER 0001_init.sql.

alter table public.referees     enable row level security;
alter table public.matches      enable row level security;
alter table public.admin_emails enable row level security;

-- ---------- referees ----------
drop policy if exists referees_select_own   on public.referees;
drop policy if exists referees_select_admin on public.referees;
drop policy if exists referees_update_own   on public.referees;
drop policy if exists referees_update_admin on public.referees;

create policy referees_select_own
  on public.referees for select
  using (id = auth.uid());

create policy referees_select_admin
  on public.referees for select
  using (public.is_admin());

create policy referees_update_own
  on public.referees for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy referees_update_admin
  on public.referees for update
  using (public.is_admin())
  with check (public.is_admin());

-- INSERT happens via the security-definer signup trigger; no INSERT policy.
-- DELETE only via cascade from auth.users.

-- ---------- matches ----------
drop policy if exists matches_insert_own    on public.matches;
drop policy if exists matches_select_own    on public.matches;
drop policy if exists matches_select_admin  on public.matches;
drop policy if exists matches_update_admin  on public.matches;
drop policy if exists matches_delete_admin  on public.matches;

-- Referee inserts only their own matches, always as 'submitted'.
create policy matches_insert_own
  on public.matches for insert
  with check (
    referee_id = auth.uid()
    and status = 'submitted'
    and approved_at is null
    and approved_by is null
  );

create policy matches_select_own
  on public.matches for select
  using (referee_id = auth.uid());

create policy matches_select_admin
  on public.matches for select
  using (public.is_admin());

create policy matches_update_admin
  on public.matches for update
  using (public.is_admin())
  with check (public.is_admin());

create policy matches_delete_admin
  on public.matches for delete
  using (public.is_admin());

-- Referees deliberately have NO update/delete policy — submissions are final from their side.

-- ---------- admin_emails ----------
-- RLS enabled, no policies = no direct access via PostgREST.
-- is_admin() reads it through SECURITY DEFINER.
-- Seed admin emails manually:
--   insert into public.admin_emails (email) values ('admin@example.com');
