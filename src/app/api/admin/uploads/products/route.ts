import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { saveFileToCpanelStorage } from '@/lib/cpanel-storage';

export async function POST(req: NextRequest) {
  try {
    // 1. Verify authenticated administrator
    const admin = await getAuthenticatedAdmin();
    if (!admin) {
      return NextResponse.json({ error: 'Unauthorized: Administrator access required.' }, { status: 401 });
    }

    // 2. Parse multipart form data
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const productId = formData.get('productId') as string | null;
    const altText = (formData.get('altText') as string | null) || 'Haire Trading PLC Food Ingredient Packaging';
    const isPrimary = formData.get('isPrimary') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'No file provided.' }, { status: 400 });
    }

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required to associate the image.' }, { status: 400 });
    }

    // 3. Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 4. Save file to cPanel server storage (NOT Supabase Storage)
    const saved = await saveFileToCpanelStorage(buffer, file.name, file.type, 'products');

    // 5. Save relative path and metadata in Supabase PostgreSQL
    const { data: imageRecord, error: dbError } = await supabaseAdmin
      .from('product_images')
      .insert({
        product_id: productId,
        file_path: saved.relativePath, // e.g. "assets/uploads/products/xyz.webp"
        alt_text: altText,
        is_primary: isPrimary,
        file_size_bytes: saved.sizeBytes,
        mime_type: saved.mimeType,
      })
      .select()
      .single();

    if (dbError) {
      console.error('Database Error storing image path in Supabase:', dbError);
      return NextResponse.json({ error: 'Failed to record image in Supabase database.' }, { status: 500 });
    }

    // 6. Log audit action
    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id,
      user_name: admin.fullName,
      action: 'PRODUCT_IMAGE_UPLOADED',
      entity_type: 'PRODUCT_IMAGE',
      entity_id: imageRecord.id,
      details: `Saved to cPanel: ${saved.relativePath} for Product: ${productId}`,
    });

    return NextResponse.json({
      success: true,
      message: 'Product image uploaded and saved to cPanel storage successfully.',
      image: {
        id: imageRecord.id,
        filePath: saved.relativePath,
        publicUrl: saved.publicUrl,
        altText,
        isPrimary,
      },
    });
  } catch (err: unknown) {
    console.error('Product Image Upload Error:', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload processing failed.' },
      { status: 500 }
    );
  }
}

