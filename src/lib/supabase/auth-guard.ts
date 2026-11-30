import { createServerSupabaseClient } from './server';
import { supabaseAdmin, isSupabaseConfigured } from './admin';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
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

    if (profileError || !profile || profile.role !== 'ADMIN') {
      // Fallback: check app_metadata if set
      if (user.app_metadata?.role === 'ADMIN' || user.user_metadata?.role === 'ADMIN') {
        return {
          id: user.id,
          email: user.email || '',
          fullName: user.user_metadata?.full_name || 'Administrator',
          role: 'ADMIN',
        };
      }
      return null;
    }

    return {
      id: profile.id,
      email: profile.email,
      fullName: profile.full_name,
      role: profile.role,
    };
  } catch (err) {
    console.error('Admin Auth Verification Error:', err);
    return null;
  }
}

