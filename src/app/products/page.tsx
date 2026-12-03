import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCard } from '@/components/products/ProductCard';
import { SingleCategoryShowcase } from '@/components/products/SingleCategoryShowcase';
import { getPublishedProducts } from '@/lib/services/products';
import { getSiteSettings } from '@/lib/services/settings';
import { ArrowUpRightIcon } from '@/components/icons/AppIcons';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Product Catalog | Haire Trading PLC',
  description:
    'Explore Haire Trading PLC products manufactured and packed in Ethiopia: SUM Mandazy Baking Powder (15g Special, 100g, 500g), Sum Bicarbonate Baking Soda, Sun-Instant Baker’s Dry Yeast (10g), SUNMIX Bread Improver (500g), and SUM Corn Starch (400g).',
};

export default async function ProductsPage() {
  const [products, settings] = await Promise.all([
    getPublishedProducts(),
    getSiteSettings(),
  ]);
  const catalogBanner = settings.sectionMedia.catalog_banner_image;

  // Group products by category preserving display order
  const categoriesMap = new Map<string, { name: string; slug: string; items: typeof products }>();

  for (const product of products) {
    const existing = categoriesMap.get(product.categorySlug);
    if (existing) {
      existing.items.push(product);
    } else {
      categoriesMap.set(product.categorySlug, {
        name: product.categoryName,
        slug: product.categorySlug,
        items: [product],
      });
    }
  }

  const categoryDescriptions: Record<string, string> = {
    'leavening-agents':
      'Baking powder, baking soda, and instant baker’s dry yeast engineered for consistent leavening and fermentation.',
    'bread-improvers':
      'All-purpose bread improvers specially formulated for Ethiopian bread recipes and commercial baking processes.',
    'starches-thickeners':
      '100% pure edible corn starch for thickening gravies, sauces, muhalabia, and delicate pastry recipes.',
  };

  const categories = Array.from(categoriesMap.values());

  return (
    <>
      <Navbar />

      <main id="main-content" className="flex-1 bg-[#F8FAFC] pb-16 sm:pb-24">
        <section className="bg-gradient-to-b from-[#F8FAFC] to-[#EEF4FF] pt-10 pb-10 sm:pt-16 sm:pb-14 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={
                catalogBanner.imageUrl
                  ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center'
                  : ''
              }
            >
              <div className={catalogBanner.imageUrl ? 'lg:col-span-7 space-y-3 sm:space-y-4' : 'max-w-3xl space-y-3 sm:space-y-4'}>
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B]">
                  Product Catalog
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0B2149] leading-tight">
                  Haire Trading PLC Ingredients &amp; Packaging Range
                </h1>
                <p className="text-sm sm:text-base md:text-lg text-[#475569] leading-relaxed">
                  Manufactured and packed in Addis Ababa, Ethiopia for commercial bakeries, food producers, wholesale distributors, and everyday culinary kitchens.
                </p>

                {/* Category Quick-Jump Navigation */}
                {categories.length > 1 && (
                  <div className="pt-2 sm:pt-3 flex flex-wrap items-center gap-2 sm:gap-2.5">
                    {categories.map((cat, idx) => (
                      <a
                        key={cat.slug}
                        href={`#${cat.slug}`}
                        className="min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[#CBD5E1] text-xs font-semibold text-[#0B2149] hover:border-[#2563EB] hover:bg-[#EEF4FF] active:scale-[0.98] transition-all shadow-2xs"
                      >
                        <span className="text-[#D94E1B] font-bold">0{idx + 1}</span>
                        <span>{cat.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#2563EB] font-bold">
                          {cat.items.length}
                        </span>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {catalogBanner.imageUrl && (
                <div className="lg:col-span-5">
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-white border border-[#E2E8F0] shadow-md">
                    <Image
                      src={catalogBanner.imageUrl}
                      alt={catalogBanner.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {categories.map((cat, idx) => (
          <section
            key={cat.slug}
            id={cat.slug}
            className={`pt-10 pb-8 sm:pt-14 sm:pb-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20 sm:scroll-mt-24 ${
              idx > 0 ? 'border-t border-[#E2E8F0]' : ''
            }`}
          >
            <div className="mb-6 sm:mb-10">
              <SectionHeading
                eyebrow={`Category 0${idx + 1}`}
                title={cat.name}
                description={categoryDescriptions[cat.slug] || ''}
                tone={cat.slug === 'starches-thickeners' || cat.slug === 'starches' ? 'harvest' : 'brand'}
              />
            </div>

            {cat.items.length === 1 ? (
              <SingleCategoryShowcase
                product={cat.items[0]}
                variant={idx % 2 === 1 ? 'navy-spotlight' : 'editorial-reversed'}
              />
            ) : (
              <div
                className={`grid grid-cols-1 gap-6 sm:gap-8 ${
                  cat.items.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-2 lg:grid-cols-3'
                }`}
              >
                {cat.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    id={product.id}
                    name={product.name}
                    slug={product.slug}
                    shortDescription={product.shortDescription}
                    categoryName={product.categoryName}
                    imageUrl={product.primaryImage}
                    imageAlt={product.images[0]?.altText}
                    packagingFormatsSummary={product.packagingFormatsSummary}
                    packagingOptions={product.packagingOptions}
                    isFeatured={product.isFeatured}
                  />
                ))}
              </div>
            )}
          </section>
        ))}

        {/* Inquiry Callout Card */}
        <section className="pt-6 sm:pt-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden bg-white border border-[#2563EB]/25 rounded-2xl p-6 sm:p-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-5 sm:gap-6 shadow-sm">
            <div
              className="pointer-events-none absolute -right-10 -bottom-10 w-56 h-56 opacity-[0.035] select-none"
              aria-hidden="true"
            >
              <Image
                src="/logo/hiblack@4x.png"
                alt=""
                fill
                sizes="224px"
                className="object-contain"
              />
            </div>
            <div className="relative z-10 space-y-2 max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-wider text-[#D94E1B]">
                Wholesale &amp; Distribution Inquiries
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0B2149]">
                Need Bulk Carton Quantities or Wholesale Pricing?
              </h3>
              <p className="text-sm text-[#475569]">
                Contact our Addis Ababa sales team directly at +251 930 12 69 69 or +251 930 33 69 69, or send your order inquiry online.
              </p>
            </div>
            <Link
              href="/contact"
              className="relative z-10 group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold hover:bg-[#14356B] active:scale-[0.985] transition-all shrink-0 shadow-xs"
            >
              <span>Submit Commercial Inquiry</span>
              <ArrowUpRightIcon className="w-4 h-4 text-[#FBB040]" />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
