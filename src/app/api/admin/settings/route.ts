import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(req: NextRequest) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin && process.env.NODE_ENV !== 'development') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();

    const { error } = await supabaseAdmin
      .from('site_settings')
      .upsert({
        id: 'default',
        company_name: body.companyName,
        tagline: body.tagline,
        hero_headline: body.heroHeadline,
        hero_subheadline: body.heroSubheadline,
        about_excerpt: body.aboutExcerpt,
        quality_philosophy: body.qualityPhilosophy,
        phone: body.phone,
        email: body.email,
        address: body.address,
        business_hours: body.businessHours,
        service_areas: body.serviceAreas,
        show_why_work_with_us: body.showWhyWorkWithUs ?? false,
        show_quality_section: body.showQualitySection ?? true,
        show_leadership: body.showLeadership ?? false,
        updated_at: new Date().toISOString(),
      });

    if (error) throw error;

    // Audit log
    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin?.id || null,
      user_name: admin?.fullName || 'Administrator',
      action: 'SITE_SETTINGS_UPDATED',
      entity_type: 'SITE_SETTINGS',
      entity_id: 'default',
      details: 'Updated contact details & section visibility toggles in Supabase',
    });

    return NextResponse.json({ success: true, message: 'Settings saved to Supabase.' });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update settings' },
      { status: 500 }
    );
  }
}

