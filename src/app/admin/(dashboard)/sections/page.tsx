import React from 'react';
import { getSiteSettings } from '@/lib/services/settings';
import { getPublishedProducts } from '@/lib/services/products';
import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { SectionMediaClient } from './SectionMediaClient';

export const dynamic = 'force-dynamic';

export default async function AdminSectionsPage() {
  const [settings, products] = await Promise.all([
    getSiteSettings(),
    getPublishedProducts(),
  ]);

  return (
    <SectionMediaClient
      initialMedia={settings.sectionMedia}
      initialSliderSlides={settings.heroSliderSlides}
      products={products}
      isDatabaseConfigured={isSupabaseConfigured}
    />
  );
}
