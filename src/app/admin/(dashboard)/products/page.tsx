import React from 'react';
import { getAdminCatalogData } from '@/lib/services/products';
import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { ProductManagerClient } from './ProductManagerClient';

export const dynamic = 'force-dynamic';

export default async function AdminProductsPage() {
  const { products, categories } = await getAdminCatalogData();

  return (
    <ProductManagerClient
      initialProducts={products}
      categories={categories}
      isDatabaseConfigured={isSupabaseConfigured}
    />
  );
}
