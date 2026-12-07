import { supabase } from './supabase';
import { must } from '../ui';
import type { Booking, Hub, Listing, Profile, Vehicle } from '../types';

export const getBookings = async () => must(await supabase.from('bookings').select('*').order('booked_at', { ascending: false }).limit(1000)) as Booking[];
export const getProfiles = async () => must(await supabase.from('profiles').select('*').order('created_at', { ascending: false })) as Profile[];
export const getVehicles = async () => must(await supabase.from('vehicles').select('*').order('created_at', { ascending: false })) as Vehicle[];
export const getHubs = async () => must(await supabase.from('hubs').select('*').order('name')) as Hub[];
export const getListings = async () => must(await supabase.from('listings').select('*').order('created_at', { ascending: false })) as Listing[];

export const byId = <T extends { id: string }>(rows: T[]) => Object.fromEntries(rows.map((r) => [r.id, r])) as Record<string, T>;

/** Bookings + the people, vehicles and hubs they refer to. */
export async function getBookingBundle() {
  const [bookings, profiles, vehicles, hubs] = await Promise.all([getBookings(), getProfiles(), getVehicles(), getHubs()]);
  return { bookings, people: byId(profiles), vehicles: byId(vehicles), hubs: byId(hubs), profiles, vehicleList: vehicles, hubList: hubs };
}
