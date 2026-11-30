import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { deleteFileFromCpanelStorage } from '@/lib/cpanel-storage';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized: Administrator access required.' }, { status: 401 });
    }

    const { id } = await params;
    const url = new URL(req.url);
    const type = url.searchParams.get('type') || 'image'; // 'image' or 'document'

    if (type === 'image') {
      // 1. Fetch image record from Supabase
      const { data: image, error: fetchErr } = await supabaseAdmin
        .from('product_images')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchErr || !image) {
        return NextResponse.json({ error: 'Image record not found in Supabase.' }, { status: 404 });
      }

      // 2. Check if another record references the exact same file path
      const { data: siblings } = await supabaseAdmin
        .from('product_images')
        .select('id')
        .eq('file_path', image.file_path)
        .neq('id', id);

      // 3. Delete from Supabase
      await supabaseAdmin.from('product_images').delete().eq('id', id);

      // 4. If no other record references the file, delete from cPanel disk
      if (!siblings || siblings.length === 0) {
        await deleteFileFromCpanelStorage(image.file_path);
      }

      // 5. Audit log
      await supabaseAdmin.from('audit_logs').insert({
        user_id: admin.id,
        user_name: admin.fullName,
        action: 'PRODUCT_IMAGE_DELETED',
        entity_type: 'PRODUCT_IMAGE',
        entity_id: id,
        details: `Deleted image ${image.file_path}`,
      });

      return NextResponse.json({ success: true, message: 'Image deleted successfully.' });
    } else {
      // Document deletion
      const { data: doc, error: fetchErr } = await supabaseAdmin
        .from('product_documents')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchErr || !doc) {
        return NextResponse.json({ error: 'Document not found.' }, { status: 404 });
      }

      await supabaseAdmin.from('product_documents').delete().eq('id', id);
      await deleteFileFromCpanelStorage(doc.file_path);

      return NextResponse.json({ success: true, message: 'Document deleted successfully.' });
    }
  } catch (err: unknown) {
    console.error('File Deletion Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Deletion failed.' },
      { status: 500 }
    );
  }
}

