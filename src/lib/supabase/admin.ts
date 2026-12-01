import { createClient } from '@supabase/supabase-js';

function isConfiguredEnvValue(val: string | undefined): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (
    trimmed.includes('placeholder') ||
    trimmed.includes('your-project-id') ||
    trimmed.includes('your-supabase-') ||
    trimmed === 'sb_secret_...' ||
    trimmed === 'sb_publishable_...' ||
    trimmed.startsWith('sb_secret_your-') ||
    trimmed.startsWith('sb_publishable_your-')
  ) {
    return false;
  }
  return true;
}

const rawSupabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL;

// Supports Supabase's new Secret key (SUPABASE_SECRET_KEY: sb_secret_...) with fallback to legacy SUPABASE_SERVICE_ROLE_KEY
const rawSecretKey =
  process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseUrl = rawSupabaseUrl || 'https://placeholder-project.supabase.co';
const supabaseSecretKey = rawSecretKey || 'sb_secret_placeholder';

export const isSupabaseConfigured = Boolean(
  isConfiguredEnvValue(rawSupabaseUrl) && isConfiguredEnvValue(rawSecretKey)
);

// Server-only administrative Supabase client
// NEVER import or use this file in client components!
export const supabaseAdmin = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
  global: {
    fetch: (input, init) =>
      fetch(input, {
        ...init,
        signal: init?.signal ?? AbortSignal.timeout(4000),
      }),
  },
});
