import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { getTrustedAppOrigin } from './authUrl';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseKey = (
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined) ??
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) ??
  ''
).trim();

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  /^https?:\/\//i.test(supabaseUrl) &&
  supabaseKey.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        flowType: 'pkce',
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export function getOAuthCallbackUrl(next?: '/reset-password'): string {
  const origin = getTrustedAppOrigin(
    typeof window !== 'undefined' ? window.location.origin : undefined,
    import.meta.env.VITE_APP_URL as string | undefined,
    import.meta.env.PROD,
  );
  const callback = new URL('/auth/callback', origin);
  if (next) callback.searchParams.set('next', next);
  return callback.toString();
}
