import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/supabase/auth-guard';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function GET() {
  try {
    const admin = await getAuthenticatedAdmin();
    if (!admin && process.env.NODE_ENV !== 'development') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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
    const admin = await getAuthenticatedAdmin();
    if (!admin && process.env.NODE_ENV !== 'development') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { id, name, slug, short_description, full_description, category_id, is_published, is_featured, display_order, seo_title, seo_description, packaging_options } = body;

    if (!name || !slug) {
      return NextResponse.json({ error: 'Product name and slug are required' }, { status: 400 });
    }

    let productId = id;

    if (productId) {
      // Update existing product
      const { error: updateError } = await supabaseAdmin
        .from('products')
        .update({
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
          updated_at: new Date().toISOString(),
        })
        .eq('id', productId);

      if (updateError) throw updateError;
    } else {
      // Create new product
      const { data: created, error: insertError } = await supabaseAdmin
        .from('products')
        .insert({
          name,
          slug,
          short_description,
          full_description,
          category_id,
          is_published: is_published ?? true,
          is_featured: is_featured ?? false,
          display_order: display_order ?? 0,
          seo_title,
          seo_description,
        })
        .select()
        .single();

      if (insertError) throw insertError;
      productId = created.id;
    }

    // Update packaging options if provided
    if (Array.isArray(packaging_options)) {
      // Delete old packaging options
      await supabaseAdmin.from('packaging_options').delete().eq('product_id', productId);

      // Insert updated packaging options
      if (packaging_options.length > 0) {
        const rows = packaging_options.map((pk: { format_name: string; size: string; net_weight?: string; description?: string; is_available?: boolean; display_order?: number }, idx: number) => ({
          product_id: productId,
          format_name: pk.format_name,
          size: pk.size,
          net_weight: pk.net_weight || null,
          description: pk.description || null,
          is_available: pk.is_available ?? true,
          display_order: pk.display_order ?? idx + 1,
        }));
        await supabaseAdmin.from('packaging_options').insert(rows);
      }
    }

    // Audit log
    await supabaseAdmin.from('audit_logs').insert({
      user_id: admin?.id || null,
      user_name: admin?.fullName || 'Administrator',
      action: id ? 'PRODUCT_UPDATED' : 'PRODUCT_CREATED',
      entity_type: 'PRODUCT',
      entity_id: productId,
      details: `Product ${name} (${slug}) saved to Supabase PostgreSQL`,
    });

    return NextResponse.json({ success: true, productId });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Save failed' },
      { status: 500 }
    );
  }
}

