import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Public Supabase client configuration.
 * Only `VITE_SUPABASE_URL` and the public `VITE_SUPABASE_ANON_KEY` are read here.
 * NEVER expose a `service_role` key in frontend code or `VITE_*` variables.
 */
function normalizeEnvValue(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/^["']+|["']+$/g, '').trim();
}

function isValidHttpUrl(value: string): boolean {
  if (!value) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const supabaseUrl = normalizeEnvValue(import.meta.env.VITE_SUPABASE_URL);
const supabaseAnonKey = normalizeEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY);

let client: SupabaseClient | null = null;

if (isValidHttpUrl(supabaseUrl) && supabaseAnonKey.length > 0) {
  try {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  } catch {
    client = null;
  }
}

export const supabase: SupabaseClient | null = client;
export const isSupabaseConfigured = client !== null;
