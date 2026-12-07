import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.EXPO_PUBLIC_SUPABASE_URL ?? import.meta.env.VITE_SUPABASE_URL ?? '') as string;
const key = (import.meta.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY ?? '') as string;

export const configured = /^https:\/\/.+/.test(url) && key.length > 20;
export const supabase = createClient(configured ? url : 'https://not-configured.supabase.co', configured ? key : 'not-configured', {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'gowheels-admin' },
});

export async function signedDoc(path?: string | null): Promise<string | null> {
  if (!path || typeof path !== 'string' || path === 'demo') return null;
  if (/^https?:/.test(path)) return path;
  const { data } = await supabase.storage.from('documents').createSignedUrl(path, 3600);
  return data?.signedUrl ?? null;
}

/** Calls an Edge Function (e.g. refund-payment) and returns its JSON, or throws a readable error. */
export async function callFn<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (error) {
    let msg = error.message;
    const ctx = (error as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      try { const j = await ctx.json(); msg = j.error ?? j.message ?? msg; } catch { /* ignore */ }
      if (ctx.status === 404) msg = 'The refund-payment function is not deployed yet (see PAYMENTS-SETUP.md).';
    }
    throw new Error(msg);
  }
  return data as T;
}

export function errMsg(e: unknown): string {
  const m = (e as { message?: string })?.message ?? String(e);
  if (/no_double_booking|exclusion/.test(m)) return 'This vehicle is already booked for those dates.';
  if (/Invalid login credentials/.test(m)) return 'Wrong email or password.';
  if (/Failed to fetch/.test(m)) return 'Network error — check your internet.';
  return m;
}
