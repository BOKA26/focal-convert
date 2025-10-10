-- Create role enum for user roles system
create type public.app_role as enum ('admin', 'user');

-- Create user_roles table (never store roles on profiles/users tables)
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role app_role not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, role)
);

-- Enable RLS on user_roles
alter table public.user_roles enable row level security;

-- Policy: Users can view their own roles
create policy "Users can view their own roles"
  on public.user_roles
  for select
  to authenticated
  using (auth.uid() = user_id);

-- Policy: Only admins can manage roles
create policy "Admins can manage all roles"
  on public.user_roles
  for all
  to authenticated
  using (
    exists (
      select 1 from public.user_roles
      where user_id = auth.uid() and role = 'admin'
    )
  );

-- Create security definer function to check roles (prevents RLS recursion)
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

-- Update registrations table SELECT policy to allow admins
drop policy if exists "Only admins can view registrations" on public.registrations;
create policy "Admins can view registrations"
  on public.registrations
  for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

-- Add validation constraints to registrations table
alter table public.registrations
  add constraint name_length check (length(trim(name)) >= 2 and length(name) <= 100),
  add constraint email_format check (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'),
  add constraint email_length check (length(email) <= 255),
  add constraint phone_length check (length(phone) >= 8 and length(phone) <= 15),
  add constraint utm_params_length check (utm_params is null or length(utm_params) <= 500);

-- Create cache table for edge function rate limiting
create table if not exists public.api_cache (
  key text primary key,
  data jsonb not null,
  cached_at timestamp with time zone default timezone('utc'::text, now()) not null,
  expires_at timestamp with time zone not null
);

alter table public.api_cache enable row level security;

-- Policy: Allow edge functions to access cache (no auth required for caching)
create policy "Public read access for cache"
  on public.api_cache
  for select
  using (expires_at > now());

create policy "Public write access for cache"
  on public.api_cache
  for insert
  with check (true);

create policy "Public update access for cache"
  on public.api_cache
  for update
  using (true);

-- Add index for cache cleanup
create index idx_api_cache_expires on public.api_cache(expires_at);