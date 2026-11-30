import React from 'react';
import { getPublishedProducts } from '@/lib/services/products';
import { AssetManagerClient } from './AssetManagerClient';

export default async function AdminAssetsPage() {
  const products = await getPublishedProducts();

  return <AssetManagerClient products={products} />;
}

