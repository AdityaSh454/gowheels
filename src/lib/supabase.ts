// Supabase connection. Fill in .env (see .env.example) to turn on the real backend.
// If the keys are missing the app runs in "demo mode" with sample data.
import 'react-native-url-polyfill/auto';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

export const isBackendOn = /^https:\/\/.+/.test(url) && key.length > 20;

export const supabase = createClient(isBackendOn ? url : 'https://demo.supabase.co', isBackendOn ? key : 'demo-key', {
  auth: {
    storage: Platform.OS === 'web' && typeof window === 'undefined' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

/** Turns Supabase/Postgres errors into short messages a customer can understand. */
export function friendlyError(e: unknown): string {
  const msg = (e as { message?: string })?.message ?? String(e);
  if (/no_double_booking|exclusion constraint/i.test(msg)) return 'Sorry, this vehicle just got booked for these dates. Please pick other dates or another vehicle.';
  if (/Invalid login credentials/i.test(msg)) return 'Wrong email or password.';
  if (/User already registered/i.test(msg)) return 'An account with this email already exists. Please log in.';
  if (/Password should be/i.test(msg)) return 'Password must be at least 6 characters.';
  if (/Email not confirmed/i.test(msg)) return 'Please confirm your email first (check your inbox), or turn off “Confirm email” in Supabase.';
  if (/rate limit/i.test(msg)) return 'Too many attempts. Please wait a minute and try again.';
  if (/Failed to fetch|Network request failed/i.test(msg)) return 'No internet connection. Please try again.';
  return msg;
}
