import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { requireAdminApiAccess } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { deleteFileFromCpanelStorage } from '@/lib/cpanel-storage';
import { getProductByIdForAdmin } from '@/lib/services/products';

interface PackagingOptionInput {
  format_name: string;
  size: string;
  net_weight?: string | null;
  description?: string | null;
  is_available?: boolean;
  display_order?: number;
}

function revalidateCatalogPaths(slug?: string | null) {
  revalidatePath('/', 'layout');
  revalidatePath('/products');
  if (slug) {
    revalidatePath(`/products/${slug}`);
  }
}

export async function GET() {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;

    const { data: products, error } = await supabaseAdmin
      .from('products')
      .select(`
        *,
        product_categories(id, name, slug),
        packaging_options(*),
        product_images(*),
        product_documents(*)
      `)
      .order('display_order', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ products });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to fetch products' },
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
    const {
      id,
      name,
      slug,
      short_description,
      full_description,
      category_id,
      is_published,
      is_featured,
      display_order,
      seo_title,
      seo_description,
      storage_instructions,
      packaging_formats_summary,
      features,
      specifications,
      packaging_options,
    } = body;

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanSlug =
      typeof slug === 'string'
        ? slug
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9-]+/g, '-')
            .replace(/^-+|-+$/g, '')
        : '';

    if (!cleanName || !cleanSlug) {
      return NextResponse.json(
        { error: 'Product name and valid URL slug are required.' },
        { status: 400 }
      );
    }

    const normalizedFeatures = Array.isArray(features)
      ? features.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : undefined;

    const normalizedSpecs =
      specifications && typeof specifications === 'object' && !Array.isArray(specifications)
        ? (specifications as Record<string, string>)
        : undefined;

    let productId = typeof id === 'string' && id.trim().length > 0 ? id.trim() : undefined;

    if (productId) {
      const updatePayload: Record<string, unknown> = {
        name: cleanName,
        slug: cleanSlug,
        short_description: short_description ?? '',
        full_description: full_description ?? short_description ?? '',
        is_published,
        is_featured,
        display_order,
        seo_title: seo_title ?? null,
        seo_description: seo_description ?? null,
        storage_instructions: storage_instructions ?? null,
        packaging_formats_summary: packaging_formats_summary ?? null,
        updated_at: new Date().toISOString(),
      };

      if (category_id) {
        updatePayload.category_id = category_id;
      }
      if (normalizedFeatures !== undefined) {
        updatePayload.features = normalizedFeatures;
      }
      if (normalizedSpecs !== undefined) {
        updatePayload.specifications = normalizedSpecs;
      }

      const { error: updateError } = await supabaseAdmin
        .from('products')
        .update(updatePayload)
        .eq('id', productId);

      if (updateError) throw updateError;
    } else {
      if (!category_id || typeof category_id !== 'string') {
        return NextResponse.json(
          { error: 'Please select a product category before creating the product.' },
          { status: 400 }
        );
      }

      const cleanShortDesc =
        typeof short_description === 'string' && short_description.trim().length > 0
          ? short_description.trim()
          : `${cleanName} supplied by Haire Trading PLC in Addis Ababa, Ethiopia.`;

      const cleanFullDesc =
        typeof full_description === 'string' && full_description.trim().length > 0
          ? full_description.trim()
          : cleanShortDesc;

      const { data: created, error: insertError } = await supabaseAdmin
        .from('products')
        .insert({
          name: cleanName,
          slug: cleanSlug,
          short_description: cleanShortDesc,
          full_description: cleanFullDesc,
          category_id,
          is_published: is_published ?? true,
          is_featured: is_featured ?? false,
          display_order: typeof display_order === 'number' ? display_order : 0,
          seo_title: seo_title ?? null,
          seo_description: seo_description ?? null,
          storage_instructions: storage_instructions ?? null,
          packaging_formats_summary: packaging_formats_summary ?? null,
          features: normalizedFeatures ?? [],
          specifications: normalizedSpecs ?? {},
        })
        .select('id')
        .single();

      if (insertError) throw insertError;
      productId = created.id;
    }

    // Update packaging options if provided
    if (Array.isArray(packaging_options)) {
      await supabaseAdmin.from('packaging_options').delete().eq('product_id', productId);

      const validOptions = (packaging_options as PackagingOptionInput[]).filter(
        (pk) => pk.format_name?.trim() && pk.size?.trim()
      );

      if (validOptions.length > 0) {
        const rows = validOptions.map((pk, idx) => ({
          product_id: productId,
          format_name: pk.format_name.trim(),
          size: pk.size.trim(),
          net_weight: pk.net_weight?.trim() || null,
          description: pk.description?.trim() || null,
          is_available: pk.is_available ?? true,
          display_order: pk.display_order ?? idx + 1,
        }));
        const { error: pkError } = await supabaseAdmin.from('packaging_options').insert(rows);
        if (pkError) throw pkError;
      }
    }

    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: id ? 'PRODUCT_UPDATED' : 'PRODUCT_CREATED',
      entity_type: 'PRODUCT',
      entity_id: productId,
      details: `Product ${cleanName} (${cleanSlug}) saved to Supabase PostgreSQL`,
    });

    revalidateCatalogPaths(cleanSlug);
    const savedProduct = productId ? await getProductByIdForAdmin(productId) : null;

    return NextResponse.json({
      success: true,
      productId,
      product: savedProduct,
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Save failed' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const auth = await requireAdminApiAccess({ requireDatabase: true });
    if (!auth.ok) return auth.response;
    const { admin } = auth;

    const id = new URL(req.url).searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 });
    }

    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from('products')
      .select(
        'id, name, slug, cpanel_download_sheet_path, product_images(id, file_path), product_documents(id, file_path)'
      )
      .eq('id', id)
      .single();

    if (fetchErr || !existing) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    }

    const imageFiles: Array<{ id: string; file_path: string }> = Array.isArray(existing.product_images)
      ? existing.product_images
      : [];
    const docFiles: Array<{ id: string; file_path: string }> = Array.isArray(existing.product_documents)
      ? existing.product_documents
      : [];

    const { error: deleteErr } = await supabaseAdmin.from('products').delete().eq('id', id);
    if (deleteErr) throw deleteErr;

    // Safely delete unreferenced cPanel image/document files
    for (const img of imageFiles) {
      const { data: siblings } = await supabaseAdmin
        .from('product_images')
        .select('id')
        .eq('file_path', img.file_path);

      if (!siblings || siblings.length === 0) {
        await deleteFileFromCpanelStorage(img.file_path);
      }
    }

    for (const doc of docFiles) {
      await deleteFileFromCpanelStorage(doc.file_path);
    }

    if (existing.cpanel_download_sheet_path) {
      await deleteFileFromCpanelStorage(existing.cpanel_download_sheet_path);
    }

    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin.id === 'local-dev-admin' ? null : admin.id,
      user_name: admin.fullName,
      action: 'PRODUCT_DELETED',
      entity_type: 'PRODUCT',
      entity_id: id,
      details: `Deleted product ${existing.name} (${existing.slug})`,
    });

    revalidateCatalogPaths(existing.slug);

    return NextResponse.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Delete failed' },
      { status: 500 }
    );
  }
}
