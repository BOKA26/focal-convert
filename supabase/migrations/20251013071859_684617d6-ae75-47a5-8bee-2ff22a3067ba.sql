-- Create settings table for admin content management
create table if not exists public.settings (
  id bigint generated always as identity primary key,
  title text default 'Réserve ta place maintenant — offre limitée',
  subtitle text default '18 octobre 2025, 20h — Prix : 25 000 FCFA',
  event_date timestamptz default '2025-10-18T20:00:00Z',
  price_text text default '25 000 FCFA',
  hero_image text,
  hero_video text,
  colors jsonb default '{"bg":"#0B0B0F","text":"#FFFFFF","cta":"#F3BB0B","ctaHover":"#E5560B"}'::jsonb,
  updated_at timestamptz default now()
);

-- Enable RLS on settings
alter table public.settings enable row level security;

-- Public can read settings (for landing page)
create policy "Public can read settings"
  on public.settings
  for select
  using (true);

-- No direct write from client (only through admin functions with service role)
create policy "Deny direct write to settings"
  on public.settings
  for insert
  with check (false);

create policy "Deny direct update to settings"
  on public.settings
  for update
  using (false);

create policy "Deny direct delete to settings"
  on public.settings
  for delete
  using (false);

-- Insert default settings if table is empty
insert into public.settings (title, subtitle, event_date, price_text, colors)
select 
  'Réserve ta place maintenant — offre limitée',
  '18 octobre 2025, 20h — Prix : 25 000 FCFA',
  '2025-10-18T20:00:00Z'::timestamptz,
  '25 000 FCFA',
  '{"bg":"#0B0B0F","text":"#FFFFFF","cta":"#F3BB0B","ctaHover":"#E5560B"}'::jsonb
where not exists (select 1 from public.settings);