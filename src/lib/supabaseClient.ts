import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Public Supabase client configuration.
 * Only `VITE_SUPABASE_URL` and the public `VITE_SUPABASE_ANON_KEY` are read here.
 * NEVER expose a `service_role` key in frontend code or `VITE_*` variables.
 */
const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ?? '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;
