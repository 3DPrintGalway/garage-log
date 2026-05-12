-- ============================================================
-- GARAGE LOG — Supabase Schema
-- Run this entire file in your Supabase SQL Editor
-- ============================================================

-- PROFILES (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text not null,
  phone text,
  location text,
  bio text,
  avatar_url text,
  created_at timestamptz default now()
);

-- VEHICLES
create table public.vehicles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  make text not null,
  model text not null,
  year integer,
  reg text,
  fuel text default 'Petrol',
  mileage integer default 0,
  colour text,
  created_at timestamptz default now()
);

-- SERVICE LOGS
create table public.service_logs (
  id uuid default gen_random_uuid() primary key,
  vehicle_id uuid references public.vehicles(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  category text not null,
  title text not null,
  mileage integer,
  cost numeric(10,2),
  garage text,
  next_due text,
  notes text,
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY — users only see their own data
-- ============================================================

alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.service_logs enable row level security;

-- Profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- Vehicles
create policy "Users can view own vehicles"
  on public.vehicles for select using (auth.uid() = user_id);
create policy "Users can insert own vehicles"
  on public.vehicles for insert with check (auth.uid() = user_id);
create policy "Users can update own vehicles"
  on public.vehicles for update using (auth.uid() = user_id);
create policy "Users can delete own vehicles"
  on public.vehicles for delete using (auth.uid() = user_id);

-- Service Logs
create policy "Users can view own logs"
  on public.service_logs for select using (auth.uid() = user_id);
create policy "Users can insert own logs"
  on public.service_logs for insert with check (auth.uid() = user_id);
create policy "Users can update own logs"
  on public.service_logs for update using (auth.uid() = user_id);
create policy "Users can delete own logs"
  on public.service_logs for delete using (auth.uid() = user_id);

-- ============================================================
-- AUTO-CREATE PROFILE on signup
-- ============================================================
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'User'));
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
