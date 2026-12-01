import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApiAccess } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { deleteFileFromCpanelStorage, saveFileToCpanelStorage } from '@/lib/cpanel-storage';

export async function POST(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const productId = (formData.get('productId') as string | null)?.trim() || '';
    const title = (formData.get('title') as string | null)?.trim() || 'Technical Product Specification Sheet';

    if (!file) {
      return NextResponse.json({ error: 'No document file provided.' }, { status: 400 });
    }

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    const { data: targetProduct, error: prodErr } = await supabaseAdmin
      .from('products')
      .select('id, slug')
      .eq('id', productId)
      .single();

    if (prodErr || !targetProduct) {
      return NextResponse.json({ error: 'Target product not found in Supabase.' }, { status: 404 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Save to cPanel server storage (local disk or remote iconfurnituree.com PHP bridge)
    const saved = await saveFileToCpanelStorage(buffer, file.name, file.type, 'documents');

    // Record in Supabase PostgreSQL
    const { data: docRecord, error: dbError } = await supabaseAdmin
      .from('product_documents')
      .insert({
        product_id: productId,
        title,
        file_path: saved.relativePath,
        file_type: 'PDF',
        file_size_bytes: saved.sizeBytes,
      })
      .select()
      .single();

    if (dbError || !docRecord) {
      await deleteFileFromCpanelStorage(saved.relativePath);
      console.error('Supabase DB Error for document:', dbError);
      return NextResponse.json({ error: 'Failed to record document metadata in Supabase.' }, { status: 500 });
    }

    // Also update product download sheet path shortcut
    await supabaseAdmin
      .from('products')
      .update({
        cpanel_download_sheet_path: saved.relativePath,
        download_sheet_title: title,
      })
      .eq('id', productId);

    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: 'PRODUCT_DOCUMENT_UPLOADED',
      entity_type: 'PRODUCT_DOCUMENT',
      entity_id: docRecord.id,
      details: `Saved document ${saved.relativePath} for Product: ${productId}`,
    });

    revalidatePath('/products');
    revalidatePath(`/products/${targetProduct.slug}`);

    return NextResponse.json({
      success: true,
      message: 'Product document saved to cPanel storage successfully.',
      document: {
        id: docRecord.id,
        title,
        filePath: saved.relativePath,
        publicUrl: saved.publicUrl,
        sizeBytes: saved.sizeBytes,
      },
    });
  } catch (err: unknown) {
    console.error('Document Upload Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Document upload failed.' },
      { status: 500 }
    );
  }
}
