import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApiAccess } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { deleteFileFromCpanelStorage, saveFileToCpanelStorage } from '@/lib/cpanel-storage';

export async function POST(req: NextRequest) {
  try {
    // 1. Verify authenticated administrator and configured database
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    // 2. Parse multipart form data
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const productId = (formData.get('productId') as string | null)?.trim() || '';
    const replaceImageId = (formData.get('replaceImageId') as string | null)?.trim() || '';
    const altText =
      ((formData.get('altText') as string | null) || '').trim() ||
      'Haire Trading PLC Food Ingredient Packaging';
    const rawIsPrimary = formData.get('isPrimary');
    const requestedPrimary = rawIsPrimary === 'true';
    const rawDisplayOrder = formData.get('displayOrder');
    const parsedDisplayOrder =
      typeof rawDisplayOrder === 'string' && rawDisplayOrder.trim() !== ''
        ? Number.parseInt(rawDisplayOrder, 10)
        : Number.NaN;

    if (!file) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!productId) {
      return NextResponse.json(
        { error: 'Product ID is required to associate the image.' },
        { status: 400 }
      );
    }

    // Verify target product exists before saving binary to disk
    const { data: targetProduct, error: prodErr } = await supabaseAdmin
      .from('products')
      .select('id, slug')
      .eq('id', productId)
      .single();

    if (prodErr || !targetProduct) {
      return NextResponse.json({ error: 'Target product not found in Supabase.' }, { status: 404 });
    }

    // 3. Convert File to Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 4. Replace existing image flow (Edit mode inline image change)
    if (replaceImageId) {
      const { data: existingImage, error: existingErr } = await supabaseAdmin
        .from('product_images')
        .select('*')
        .eq('id', replaceImageId)
        .eq('product_id', productId)
        .single();

      if (existingErr || !existingImage) {
        return NextResponse.json(
          { error: 'Image record to replace was not found.' },
          { status: 404 }
        );
      }

      const saved = await saveFileToCpanelStorage(buffer, file.name, file.type, 'products');

      if (requestedPrimary) {
        await supabaseAdmin
          .from('product_images')
          .update({ is_primary: false })
          .eq('product_id', productId);
      }

      const nextIsPrimary = requestedPrimary ? true : Boolean(existingImage.is_primary);
      const nextAlt =
        formData.get('altText') && altText !== 'Haire Trading PLC Food Ingredient Packaging'
          ? altText
          : existingImage.alt_text || altText;

      const { data: updatedRecord, error: updateErr } = await supabaseAdmin
        .from('product_images')
        .update({
          file_path: saved.relativePath,
          alt_text: nextAlt,
          is_primary: nextIsPrimary,
          file_size_bytes: saved.sizeBytes,
          mime_type: saved.mimeType,
        })
        .eq('id', replaceImageId)
        .select()
        .single();

      if (updateErr || !updatedRecord) {
        await deleteFileFromCpanelStorage(saved.relativePath);
        return NextResponse.json(
          { error: 'Failed to update image record in Supabase database.' },
          { status: 500 }
        );
      }

      // Safely unlink previous file from cPanel disk if no sibling rows reference it
      if (existingImage.file_path && existingImage.file_path !== saved.relativePath) {
        const { data: siblings } = await supabaseAdmin
          .from('product_images')
          .select('id')
          .eq('file_path', existingImage.file_path)
          .neq('id', replaceImageId);

        if (!siblings || siblings.length === 0) {
          await deleteFileFromCpanelStorage(existingImage.file_path);
        }
      }

      await supabaseAdmin.from('audit_logs').insert({
        user_id: admin.id === 'local-dev-admin' ? null : admin.id,
        user_name: admin.fullName,
        action: 'PRODUCT_IMAGE_REPLACED',
        entity_type: 'PRODUCT_IMAGE',
        entity_id: updatedRecord.id,
        details: `Replaced image ${existingImage.file_path} -> ${saved.relativePath} for Product: ${productId}`,
      });

      revalidatePath('/', 'layout');
      revalidatePath('/products');
      revalidatePath(`/products/${targetProduct.slug}`);

      return NextResponse.json({
        success: true,
        replaced: true,
        message: 'Product image replaced and saved to cPanel storage successfully.',
        image: {
          id: updatedRecord.id,
          filePath: saved.relativePath,
          publicUrl: saved.publicUrl,
          altText: updatedRecord.alt_text,
          isPrimary: updatedRecord.is_primary,
          displayOrder: updatedRecord.display_order,
        },
      });
    }

    // 5. Add new image flow
    const { data: existingImages } = await supabaseAdmin
      .from('product_images')
      .select('id, is_primary, display_order')
      .eq('product_id', productId);

    const existingList = existingImages || [];
    const effectiveIsPrimary = existingList.length === 0 ? true : requestedPrimary;
    const maxOrder = existingList.reduce(
      (max, img) => Math.max(max, typeof img.display_order === 'number' ? img.display_order : 0),
      0
    );
    const nextDisplayOrder = Number.isFinite(parsedDisplayOrder)
      ? parsedDisplayOrder
      : maxOrder + 1;

    // Clear existing primary flags if this new image is marked primary
    if (effectiveIsPrimary && existingList.length > 0) {
      await supabaseAdmin
        .from('product_images')
        .update({ is_primary: false })
        .eq('product_id', productId);
    }

    // 6. Save file to cPanel server storage (NOT Supabase Storage)
    const saved = await saveFileToCpanelStorage(buffer, file.name, file.type, 'products');

    // 7. Save relative path and metadata in Supabase PostgreSQL
    const { data: imageRecord, error: dbError } = await supabaseAdmin
      .from('product_images')
      .insert({
        product_id: productId,
        file_path: saved.relativePath, // e.g. "assets/uploads/products/xyz.webp"
        alt_text: altText,
        is_primary: effectiveIsPrimary,
        display_order: nextDisplayOrder,
        file_size_bytes: saved.sizeBytes,
        mime_type: saved.mimeType,
      })
      .select()
      .single();

    if (dbError || !imageRecord) {
      await deleteFileFromCpanelStorage(saved.relativePath);
      console.error('Database Error storing image path in Supabase:', dbError);
      return NextResponse.json(
        { error: 'Failed to record image in Supabase database.' },
        { status: 500 }
      );
    }

    // 8. Log audit action
    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: 'PRODUCT_IMAGE_UPLOADED',
      entity_type: 'PRODUCT_IMAGE',
      entity_id: imageRecord.id,
      details: `Saved to cPanel: ${saved.relativePath} for Product: ${productId}`,
    });

    revalidatePath('/', 'layout');
    revalidatePath('/products');
    revalidatePath(`/products/${targetProduct.slug}`);

    return NextResponse.json({
      success: true,
      message: 'Product image uploaded and saved to cPanel storage successfully.',
      image: {
        id: imageRecord.id,
        filePath: saved.relativePath,
        publicUrl: saved.publicUrl,
        altText: imageRecord.alt_text,
        isPrimary: effectiveIsPrimary,
        displayOrder: nextDisplayOrder,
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
