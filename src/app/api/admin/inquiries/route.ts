import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApiAccess } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function GET(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;

    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');

    let query = supabaseAdmin
      .from('inquiries')
      .select('*, inquiry_notes(*)')
      .order('created_at', { ascending: false });

    if (status && status !== 'ALL') {
      query = query.eq('status', status);
    }

    const { data: inquiries, error } = await query;
    if (error) throw error;

    return NextResponse.json({ inquiries: inquiries || [] });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch inquiries' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const body = await req.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: 'Inquiry ID and new status are required' }, { status: 400 });
    }

    const { error: updateError } = await supabaseAdmin
      .from('inquiries')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (updateError) throw updateError;

    // Audit log
    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: 'INQUIRY_STATUS_UPDATED',
      entity_type: 'INQUIRY',
      entity_id: id,
      details: `Status set to ${status}`,
    });

    return NextResponse.json({ success: true, id, status });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Update failed' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const body = await req.json();
    const { inquiryId, content } = body;

    if (!inquiryId || !content) {
      return NextResponse.json({ error: 'Inquiry ID and note content required' }, { status: 400 });
    }

    const { data: note, error: noteError } = await supabaseAdmin
      .from('inquiry_notes')
      .insert({
        inquiry_id: inquiryId,
        author_name: admin.fullName,
        content,
      })
      .select()
      .single();

    if (noteError) throw noteError;

    return NextResponse.json({ success: true, note });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Note creation failed' },
      { status: 500 }
    );
  }
}
