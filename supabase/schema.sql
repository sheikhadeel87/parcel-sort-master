-- Run in Supabase SQL Editor (Dashboard → SQL → New query)
-- Enable anonymous auth: Authentication → Providers → Anonymous sign-ins → ON
-- Also ensure: Authentication → Settings → Allow new users to sign up → ON

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  avatar_id text not null default 'default-uniform',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.player_progress (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  progress jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.player_progress enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id);

create policy "progress_select_own"
  on public.player_progress for select
  using (auth.uid() = user_id);

create policy "progress_insert_own"
  on public.player_progress for insert
  with check (auth.uid() = user_id);

create policy "progress_update_own"
  on public.player_progress for update
  using (auth.uid() = user_id);
