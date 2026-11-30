import React from 'react';
import { getPublishedProducts } from '@/lib/services/products';
import { ProductManagerClient } from './ProductManagerClient';

export default async function AdminProductsPage() {
  const products = await getPublishedProducts();

  return <ProductManagerClient initialProducts={products} />;
}

