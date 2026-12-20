import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured =
  Boolean(supabaseUrl) &&
  Boolean(supabaseKey) &&
  /^https?:\/\//i.test(supabaseUrl) &&
  supabaseKey.length > 20;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

export function getOAuthCallbackUrl(): string {
  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : ((import.meta.env.VITE_APP_URL as string | undefined) ?? 'http://localhost:5173');
  return `${origin}/auth/callback`;
}
