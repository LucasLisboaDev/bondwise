-- Row Level Security for Bondwise on Supabase.
--
-- Applied by Alembic revision 0002 (`uv run alembic upgrade head`).
-- To apply by hand instead, paste this file into the Supabase SQL Editor and run it.
--
-- How access works:
--   The browser uses Supabase only for login. All product reads and writes go through FastAPI,
--   which connects with the database password and filters every query by the current user.
--   That connection is the table owner, so it is not limited by these policies.
--   These policies protect the public Data API. A request with the publishable key alone gets
--   nothing. A logged in user can only read their own rows and can never write directly.
--   safety_events and interviews get no policy at all, so they are invisible through the Data API.

alter table public.users          enable row level security;
alter table public.assessments    enable row level security;
alter table public.interviews     enable row level security;
alter table public.profiles       enable row level security;
alter table public.safety_events  enable row level security;
alter table public.shares         enable row level security;
alter table public.alembic_version enable row level security;

drop policy if exists "users_select_own" on public.users;
create policy "users_select_own" on public.users
  for select to authenticated
  using (id = (select auth.uid()));

drop policy if exists "assessments_select_own" on public.assessments;
create policy "assessments_select_own" on public.assessments
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "shares_select_own" on public.shares;
create policy "shares_select_own" on public.shares
  for select to authenticated
  using (user_id = (select auth.uid()));
