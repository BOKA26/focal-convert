-- Create registrations table
create table public.registrations (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  phone text not null,
  consent boolean not null default false,
  utm_params text,
  created_at timestamp with time zone default timezone('utc', now()) not null
);

-- Enable Row Level Security
alter table public.registrations enable row level security;

-- Allow anonymous users to insert registrations (for the registration form)
create policy "Anyone can register"
  on public.registrations
  for insert
  to anon
  with check (true);

-- Only service role can read registrations (admin access only)
create policy "Only admins can view registrations"
  on public.registrations
  for select
  to authenticated
  using (false);

-- Create index for faster email lookups
create index idx_registrations_email on public.registrations(email);
create index idx_registrations_created_at on public.registrations(created_at desc);