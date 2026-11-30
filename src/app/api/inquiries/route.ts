import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { inquirySchema } from '@/lib/validations';
import { checkRateLimit } from '@/lib/rateLimit';

export async function POST(req: NextRequest) {
  try {
    // 1. IP-based rate limiting
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '127.0.0.1';
    const rateLimit = checkRateLimit(`inquiry:${ip}`, 5, 10 * 60 * 1000);

    if (!rateLimit.success) {
      return NextResponse.json(
        {
          error: `Too many inquiries submitted from this connection. Please wait ${rateLimit.resetInSec} seconds before trying again.`,
        },
        { status: 429 }
      );
    }

    // 2. Parse and validate body
    const body = await req.json();
    const result = inquirySchema.safeParse(body);

    if (!result.success) {
      const firstError = result.error.issues[0]?.message || 'Invalid form data';
      return NextResponse.json({ error: firstError, details: result.error.flatten() }, { status: 400 });
    }

    const data = result.data;

    // 3. Save to Supabase PostgreSQL database
    const { data: inquiry, error: dbError } = await supabaseAdmin
      .from('inquiries')
      .insert({
        full_name: data.fullName,
        company: data.company || null,
        email: data.email,
        phone: data.phone || null,
        inquiry_type: data.inquiryType,
        product_id: data.productId || null,
        product_name: data.productName || null,
        message: data.message,
        privacy_consent: data.privacyConsent,
        status: 'NEW',
      })
      .select()
      .single();

    if (dbError) {
      console.error('Supabase DB Insert Error for Inquiry:', dbError);
      return NextResponse.json(
        { error: 'Failed to record your inquiry in the database. Please try again.' },
        { status: 500 }
      );
    }

    // 4. Record audit log in Supabase
    await supabaseAdmin.from('audit_logs').insert({
      action: 'INQUIRY_RECEIVED',
      entity_type: 'INQUIRY',
      entity_id: inquiry.id,
      details: `Inquiry from ${data.fullName} (${data.company || 'Individual'}), Type: ${data.inquiryType}`,
      ip_address: ip,
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Your business inquiry has been recorded successfully. Our commercial sales team will review your requirements and respond promptly.',
        inquiryId: inquiry.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Inquiry Submission Error:', error);
    return NextResponse.json(
      { error: 'An unexpected server error occurred while submitting your inquiry. Please try again or contact us directly by phone.' },
      { status: 500 }
    );
  }
}
