-- =============================================================
-- GoWheels · Phase 2: photo & document uploads
-- Supabase → SQL Editor → New query → paste this file → Run
-- Safe to run more than once. Does NOT delete any existing data.
-- =============================================================

-- 1. Storage buckets
--    vehicle-photos: public (anyone can see car photos)
--    documents:      private (only the owner and admins)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('vehicle-photos', 'vehicle-photos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']),
  ('documents', 'documents', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- 2. Who can do what. Every file lives in a folder named after the user's id: <user id>/...
drop policy if exists "gw photos: anyone can view" on storage.objects;
drop policy if exists "gw photos: upload own" on storage.objects;
drop policy if exists "gw photos: change own" on storage.objects;
drop policy if exists "gw photos: delete own" on storage.objects;
drop policy if exists "gw docs: view own" on storage.objects;
drop policy if exists "gw docs: upload own" on storage.objects;
drop policy if exists "gw docs: change own" on storage.objects;
drop policy if exists "gw docs: delete own" on storage.objects;

create policy "gw photos: anyone can view" on storage.objects for select
  using (bucket_id = 'vehicle-photos');
create policy "gw photos: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'vehicle-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "gw photos: change own" on storage.objects for update to authenticated
  using (bucket_id = 'vehicle-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "gw photos: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'vehicle-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

create policy "gw docs: view own" on storage.objects for select to authenticated
  using (bucket_id = 'documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
create policy "gw docs: upload own" on storage.objects for insert to authenticated
  with check (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "gw docs: change own" on storage.objects for update to authenticated
  using (bucket_id = 'documents' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "gw docs: delete own" on storage.objects for delete to authenticated
  using (bucket_id = 'documents' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));

-- 3. New columns for photo links (existing rows keep working)
alter table public.listings add column if not exists photo_urls jsonb not null default '{}';
alter table public.vehicles add column if not exists photos text[] not null default '{}';

-- 4. When a listing goes live, copy its photos to the bookable vehicle (Front photo first)
create or replace function public.listing_photo_list(p jsonb) returns text[]
language sql immutable as $$
  select coalesce(array_agg(v order by case k when 'Front' then 0 when 'Back' then 1 when 'Left side' then 2
    when 'Right side' then 3 when 'Interior' then 4 when 'Dashboard' then 5 else 6 end), '{}')
  from jsonb_each_text(coalesce(p, '{}')) as t(k, v) where v like 'http%';
$$;

create or replace function public.sync_listing_vehicle() returns trigger
language plpgsql security definer set search_path = public as $$
declare host text;
begin
  if new.status = 'live' then
    select nullif(split_part(name, ' ', 1), '') || ' ' || coalesce(left(nullif(split_part(name, ' ', 2), ''), 1) || '.', '')
      into host from public.profiles where id = new.owner_id;
    insert into public.vehicles (id, name, type, category, year, fuel, transmission, seats, reg,
      price_per_day, price_per_hour, deposit, free_km_per_day, extra_km, hub_id, host_name, listing_id, active, photos)
    values ('h' || left(replace(new.id::text, '-', ''), 8), new.brand || ' ' || new.model, new.type,
      case when new.type = 'car' then 'Car' else 'Bike' end, new.year, new.fuel, new.transmission,
      case when new.type = 'car' then 5 else 2 end, new.reg, new.price, greatest(new.price / 10, 1),
      case when new.type = 'car' then 3000 else 1500 end, case when new.type = 'car' then 300 else 200 end,
      case when new.type = 'car' then 12 else 5 end, new.hub_id, coalesce(trim(host), 'Host'), new.id, new.available,
      public.listing_photo_list(new.photo_urls))
    on conflict (listing_id) do update set
      name = excluded.name, year = excluded.year, fuel = excluded.fuel, transmission = excluded.transmission,
      reg = excluded.reg, price_per_day = excluded.price_per_day, price_per_hour = excluded.price_per_hour,
      hub_id = excluded.hub_id, active = excluded.active, photos = excluded.photos;
  else
    update public.vehicles set active = false where listing_id = new.id;
  end if;
  return new;
end $$;

-- Refresh photos of listings that are already live
update public.listings set status = status where status = 'live';
