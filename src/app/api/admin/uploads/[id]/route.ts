import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApiAccess } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { deleteFileFromCpanelStorage } from '@/lib/cpanel-storage';

function revalidateCatalogPaths() {
  revalidatePath('/', 'layout');
  revalidatePath('/products');
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const { id } = await params;
    const body = await req.json();

    // Batch reorder mode: [id] is productId and body.orderedIds lists image IDs in desired order
    if (body?.action === 'reorder' && Array.isArray(body.orderedIds)) {
      const orderedIds = body.orderedIds.filter((item: unknown): item is string => typeof item === 'string');
      if (orderedIds.length === 0) {
        return NextResponse.json({ error: 'orderedIds array is required for reordering.' }, { status: 400 });
      }

      await Promise.all(
        orderedIds.map((imgId: string, idx: number) =>
          supabaseAdmin
            .from('product_images')
            .update({ display_order: idx + 1 })
            .eq('id', imgId)
            .eq('product_id', id)
        )
      );

      revalidateCatalogPaths();
      return NextResponse.json({ success: true, message: 'Image display order updated.' });
    }

    // Single image update mode: [id] is imageId
    const { data: image, error: fetchErr } = await supabaseAdmin
      .from('product_images')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchErr || !image) {
      return NextResponse.json({ error: 'Image record not found in Supabase.' }, { status: 404 });
    }

    if (body?.isPrimary === true) {
      await supabaseAdmin
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', image.product_id);
    }

    const updates: Record<string, unknown> = {};
    if (typeof body?.isPrimary === 'boolean') {
      updates.is_primary = body.isPrimary;
    }
    if (typeof body?.altText === 'string' && body.altText.trim().length > 0) {
      updates.alt_text = body.altText.trim();
    }
    if (typeof body?.displayOrder === 'number') {
      updates.display_order = body.displayOrder;
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid update fields supplied.' }, { status: 400 });
    }

    const { error: updateErr } = await supabaseAdmin
      .from('product_images')
      .update(updates)
      .eq('id', id);

    if (updateErr) throw updateErr;

    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: body?.isPrimary ? 'PRODUCT_PRIMARY_IMAGE_SET' : 'PRODUCT_IMAGE_UPDATED',
      entity_type: 'PRODUCT_IMAGE',
      entity_id: id,
      details: `Updated image ${image.file_path} for product ${image.product_id}`,
    });

    revalidateCatalogPaths();
    return NextResponse.json({ success: true, message: 'Product image updated.' });
  } catch (err: unknown) {
    console.error('Image Update Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Update failed.' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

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
      const { error: delErr } = await supabaseAdmin.from('product_images').delete().eq('id', id);
      if (delErr) throw delErr;

      // 3b. Promote the next remaining image to primary if we deleted the primary image
      if (image.is_primary) {
        const { data: remaining } = await supabaseAdmin
          .from('product_images')
          .select('id')
          .eq('product_id', image.product_id)
          .order('display_order', { ascending: true })
          .limit(1);

        if (remaining && remaining.length > 0) {
          await supabaseAdmin
            .from('product_images')
            .update({ is_primary: true })
            .eq('id', remaining[0].id);
        }
      }

      // 4. If no other record references the file, delete from cPanel disk
      if (!siblings || siblings.length === 0) {
        await deleteFileFromCpanelStorage(image.file_path);
      }

      // 5. Audit log
      await supabaseAdmin.from('audit_logs').insert({
        user_id: admin.id === 'local-dev-admin' ? null : admin.id,
        user_name: admin.fullName,
        action: 'PRODUCT_IMAGE_DELETED',
        entity_type: 'PRODUCT_IMAGE',
        entity_id: id,
        details: `Deleted image ${image.file_path}`,
      });

      revalidateCatalogPaths();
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

      revalidateCatalogPaths();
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
