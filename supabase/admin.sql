-- =============================================================
-- GoWheels · Phase 3: Admin panel helpers
-- Supabase → SQL Editor → New query → paste this file → Run
-- Safe to run more than once. Does NOT delete any data.
-- =============================================================

-- 1. Note from admin to host (e.g. why a listing was rejected)
alter table public.listings add column if not exists admin_note text;

create or replace function public.protect_listing() returns trigger
language plpgsql as $$
begin
  if not public.can_override() then
    if tg_op = 'INSERT' then
      new.status := 'review'; new.earned := 0; new.admin_note := null;
    else
      new.status := old.status; new.earned := old.earned; new.owner_id := old.owner_id; new.admin_note := old.admin_note;
    end if;
  end if;
  return new;
end $$;

-- 2. When a trip is completed: count the trip and pay the host 80% of the rent
create or replace function public.on_booking_completed() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'completed' and old.status <> 'completed' then
    update public.vehicles set trips = trips + 1 where id = new.vehicle_id;
    update public.listings l set earned = l.earned + round((new.rent - new.discount) * 0.8)
      from public.vehicles v where v.id = new.vehicle_id and v.listing_id = l.id;
  end if;
  return new;
end $$;

drop trigger if exists bookings_completed on public.bookings;
create trigger bookings_completed after update on public.bookings
  for each row execute function public.on_booking_completed();

-- 3. Make YOURSELF admin: replace the email below with your login email, then Run.
update public.profiles set is_admin = true where email = 'YOUR-EMAIL@gmail.com';

-- Check: this should show your row with is_admin = true
select name, email, is_admin from public.profiles where is_admin;
