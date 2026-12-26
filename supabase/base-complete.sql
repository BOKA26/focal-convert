-- Base complète de ce site : son espace réservé dans un projet Supabase partagé.
-- Administrateurs : un seul endroit, invisible du public
create schema prive;
create table prive.admins (user_id uuid not null references auth.users(id) on delete cascade, site text not null, primary key (user_id, site));
alter table prive.admins enable row level security;
create function prive.est_admin(_site text) returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from prive.admins where user_id = (select auth.uid()) and site in (_site, '*')) $$;
revoke all on function prive.est_admin(text) from public;
grant usage on schema prive to authenticated;
grant execute on function prive.est_admin(text) to authenticated;

-- ===== billets =====
create schema billets;
grant usage on schema billets to anon, authenticated, service_role;
create table billets.settings (
  id bigint generated always as identity primary key,
  title text, subtitle text, event_date timestamptz, price_text text, hero_image text, hero_video text,
  places integer not null default 100 check (places >= 0), updated_at timestamptz default now());
create table billets.registrations (
  id bigint generated always as identity primary key,
  name text not null check (char_length(trim(name)) between 2 and 100),
  email text not null unique check (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$' and char_length(email) <= 255),
  phone text not null unique check (char_length(phone) between 8 and 15),
  quantity integer not null default 1 check (quantity between 1 and 10),
  consent boolean not null default false,
  utm_params text check (char_length(utm_params) <= 500),
  ticket_code text not null unique,
  created_at timestamptz not null default now());
alter table billets.settings enable row level security;
alter table billets.registrations enable row level security;
grant select on billets.settings to anon, authenticated;
grant update on billets.settings to authenticated;
grant select, delete on billets.registrations to authenticated;
create policy "lecture publique" on billets.settings for select using (true);
create policy "admin modifie" on billets.settings for update to authenticated using (prive.est_admin('billets')) with check (prive.est_admin('billets'));
create policy "admin lit" on billets.registrations for select to authenticated using (prive.est_admin('billets'));
create policy "admin supprime" on billets.registrations for delete to authenticated using (prive.est_admin('billets'));
create function billets.places_restantes() returns integer language sql stable security definer set search_path = ''
as $$ select greatest(0, (select places from billets.settings order by id desc limit 1) - coalesce((select sum(quantity) from billets.registrations), 0))::int $$;
create function billets.inscrire(p_name text, p_email text, p_phone text, p_quantity integer, p_consent boolean, p_utm text default null) returns jsonb language plpgsql security definer set search_path = ''
as $$
declare s record; r record; code text;
begin
  -- une inscription à la fois : jamais plus de billets que de places
  select * into s from billets.settings order by id desc limit 1 for update;
  if s.event_date < now() then return jsonb_build_object('error','TERMINE','message','Les inscriptions sont terminées.'); end if;
  if exists (select 1 from billets.registrations where email = lower(trim(p_email)) or phone = p_phone) then
    return jsonb_build_object('error','DUPLICATE_REGISTRATION','message','Une inscription existe déjà avec cet e-mail ou ce téléphone.'); end if;
  if coalesce(p_quantity,1) > billets.places_restantes() then return jsonb_build_object('error','COMPLET','message','Il ne reste plus assez de places.'); end if;
  code := upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  insert into billets.registrations (name, email, phone, quantity, consent, utm_params, ticket_code)
  values (trim(p_name), lower(trim(p_email)), p_phone, coalesce(p_quantity,1), coalesce(p_consent,false), left(p_utm,500), code) returning * into r;
  return jsonb_build_object('registration_id', r.id, 'ticket_code', r.ticket_code);
end $$;
create function billets.ma_reservation(p_id bigint, p_code text) returns jsonb language sql stable security definer set search_path = ''
as $$ select jsonb_build_object('id',id,'name',name,'phone',phone,'quantity',quantity,'ticket_code',ticket_code) from billets.registrations where id = p_id and ticket_code = p_code $$;
create function billets.est_admin() returns boolean language sql stable set search_path = '' as $$ select prive.est_admin('billets') $$;
revoke all on all functions in schema billets from public;
grant execute on function billets.places_restantes(), billets.inscrire(text,text,text,integer,boolean,text), billets.ma_reservation(bigint,text) to anon, authenticated;
grant execute on function billets.est_admin() to authenticated;
insert into billets.settings (title, subtitle, event_date, price_text, places) values
('Réserve ta place', 'Événement de démonstration — samedi 26 juin 2027 à 20h. Prix : 25 000 FCFA.', '2027-06-26T20:00:00Z', '25 000 FCFA', 100);
