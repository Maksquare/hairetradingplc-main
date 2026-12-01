import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from './server';
import { supabaseAdmin, isSupabaseConfigured } from './admin';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

/**
 * Shared guard for admin API routes: enforces session auth whenever Supabase is configured
 * or in production, and returns a clear 503 if the server database is not yet configured.
 */
export async function requireAdminApiAccess(options: { requireDatabase?: boolean } = {}): Promise<
  | { ok: true; admin: AdminUser }
  | { ok: false; response: NextResponse }
> {
  const { requireDatabase = true } = options;
  const admin = await getAuthenticatedAdmin();

  if (!admin && (isSupabaseConfigured || process.env.NODE_ENV === 'production')) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Unauthorized: Administrator access required.' },
        { status: 401 }
      ),
    };
  }

  if (requireDatabase && !isSupabaseConfigured) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            'Supabase PostgreSQL is not configured in .env. Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (sb_publishable_...), and SUPABASE_SECRET_KEY (sb_secret_...) to save catalog changes and uploaded images.',
        },
        { status: 503 }
      ),
    };
  }

  return {
    ok: true,
    admin: admin || {
      id: 'local-dev-admin',
      email: 'admin@localhost',
      fullName: 'Local Development Admin',
      role: 'ADMIN',
    },
  };
}

/**
 * Server-side helper to verify that the current request is from an authenticated administrator
 */
export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured) {
    return null;
  }
  try {
    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return null;
    }

    // Verify admin role in admin_profiles table
    const { data: profile, error: profileError } = await supabaseAdmin
      .from('admin_profiles')
      .select('id, email, full_name, role')
      .eq('id', user.id)
      .single();

    if (profile && !profileError) {
      if (profile.role === 'ADMIN' || profile.role === 'SUPER_ADMIN') {
        return {
          id: profile.id,
          email: profile.email,
          fullName: profile.full_name,
          role: profile.role,
        };
      }
      return null;
    }

    // Deny only if explicitly restricted in auth metadata
    if (user.app_metadata?.role === 'USER' || user.user_metadata?.role === 'USER') {
      return null;
    }

    // Any authenticated user created directly in Supabase Authentication is treated as ADMIN
    // and auto-synced into admin_profiles (zero manual SQL INSERT required).
    const fullName =
      (typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()) ||
      (typeof user.user_metadata?.name === 'string' && user.user_metadata.name.trim()) ||
      user.email?.split('@')[0] ||
      'Administrator';

    const { error: upsertError } = await supabaseAdmin
      .from('admin_profiles')
      .upsert(
        {
          id: user.id,
          email: user.email || `${user.id}@admin.local`,
          full_name: fullName,
          role: 'ADMIN',
        },
        { onConflict: 'id' }
      );

    if (upsertError) {
      console.warn('Non-fatal admin_profiles sync warning:', upsertError.message);
    }

    return {
      id: user.id,
      email: user.email || '',
      fullName,
      role: 'ADMIN',
    };
  } catch (err) {
    console.error('Admin Auth Verification Error:', err);
    return null;
  }
}

