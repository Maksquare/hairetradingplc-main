import React from 'react';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ProductImageGallery } from '@/components/products/ProductImageGallery';
import { ProductCard } from '@/components/products/ProductCard';
import { getProductBySlug, getPublishedProducts } from '@/lib/services/products';
import {
  PackageIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  FileTextIcon,
  ArrowRightIcon,
  CaretRightIcon,
  MedalIcon,
} from '@/components/icons/AppIcons';

interface ProductDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: 'Product Not Found',
    };
  }

  return {
    title: product.seoTitle || `${product.name} | Haire Trading PLC`,
    description: product.seoDescription || product.shortDescription,
    openGraph: {
      title: product.seoTitle || `${product.name} — Haire Trading PLC`,
      description: product.seoDescription || product.shortDescription,
      images: [
        {
          url: product.primaryImage,
          alt: product.name,
        },
      ],
    },
  };
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { slug } = await params;
  if (slug === 'baking-powder') {
    redirect('/products/baking-powder-15g');
  }

  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const isSpecial15gProduct = product.slug === 'baking-powder-15g';
  const isBakingPowder = product.slug.startsWith('baking-powder');
  const packBadgeLabel =
    product.slug === 'baking-powder-15g'
      ? '15 g Special • For 500 g Flour'
      : product.slug === 'baking-powder-100g'
        ? '100 g Retail Box'
        : product.slug === 'baking-powder-500g'
          ? '500 g Bakery Box'
          : undefined;

  const allProducts = await getPublishedProducts();
  const relatedProducts = [...allProducts]
    .filter((p) => p.slug !== product.slug)
    .sort((a, b) => {
      const rank = (p: typeof product) => {
        if (isBakingPowder && p.slug.startsWith('baking-powder')) return 0;
        if (p.categorySlug === product.categorySlug) return 1;
        if (p.slug === 'baking-powder-15g') return 2;
        return 3;
      };
      return rank(a) - rank(b);
    })
    .slice(0, 6);

  const confirmedSizes = ['15 g', '100 g', '500 g', '10 g', '400 g'];

  // Clean Schema.org Product JSON-LD (omits unverified prices/reviews)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.shortDescription,
    image: product.primaryImage,
    category: product.categoryName,
    brand: {
      '@type': 'Brand',
      name: 'Haire Trading PLC',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />

      <main id="main-content" className="flex-1 bg-[#F8FAFC] pb-16 sm:pb-24">
        {/* Breadcrumbs */}
        <div className="bg-white border-b border-[#E2E8F0] py-3 sm:py-3.5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-[#475569]" aria-label="Breadcrumb">
              <Link href="/" className="hover:text-[#0B2149] transition-colors py-0.5">
                Home
              </Link>
              <CaretRightIcon className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
              <Link href="/products" className="hover:text-[#0B2149] transition-colors py-0.5">
                Products
              </Link>
              <CaretRightIcon className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
              <Link
                href={`/products#${product.categorySlug}`}
                className="hover:text-[#0B2149] transition-colors py-0.5 truncate max-w-[140px] sm:max-w-none"
              >
                {product.categoryName}
              </Link>
              <CaretRightIcon className="w-3.5 h-3.5 text-[#CBD5E1] shrink-0" />
              <span className="font-semibold text-[#0B2149] truncate max-w-[200px] sm:max-w-none" aria-current="page">
                {product.name}
              </span>
            </nav>
          </div>
        </div>

        {/* Product Hero & Specifications Section */}
        <section className="pt-6 pb-12 sm:pt-10 sm:pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14">
              {/* Left Column: Interactive Image & Packaging Gallery */}
              <div className="lg:col-span-5 space-y-4">
                <ProductImageGallery
                  productName={product.name}
                  images={product.images}
                  fallbackImage={product.primaryImage}
                  badgeText={packBadgeLabel}
                />

                {/* Storage Instructions Card */}
                {product.storageInstructions && (
                  <div className="group bg-[#EEF4FF]/60 border border-[#CBD5E1] rounded-xl p-5 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                      <ShieldCheckIcon className="w-4 h-4 text-[#2563EB]" />
                      <span>Storage Instructions</span>
                    </div>
                    <p className="text-xs text-[#475569] leading-relaxed">
                      {product.storageInstructions}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Title, Confirmed Packaging, Specs & Inquiry CTA */}
              <div className="lg:col-span-7 space-y-8">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B]">
                      {product.categoryName}
                    </span>
                    <span className="h-px w-6 bg-[#F25C2A]/60" />
                    <span className="text-xs font-semibold text-[#475569]">Made / Packed in Ethiopia</span>
                  </div>

                  <h1 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0B2149]">
                    {product.name}
                  </h1>

                  <p className="text-sm sm:text-base md:text-lg text-[#475569] leading-relaxed">
                    {product.shortDescription}
                  </p>
                </div>

                {/* Confirmed Packaging Formats */}
                <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-7 space-y-4 sm:space-y-5 shadow-xs">
                  <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                    <div className="group flex items-center gap-2">
                      <PackageIcon className="w-4 h-4 text-[#D94E1B]" />
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                        Packaging Formats &amp; Sizes
                      </h3>
                    </div>
                    <span className="text-[11px] text-[#64748B]">Haire Trading PLC</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {product.packagingOptions.map((opt) => {
                      const isSpecial15g = isSpecial15gProduct && opt.size.includes('15 g');
                      const isConfirmed = confirmedSizes.some((s) => opt.size.includes(s));
                      return (
                        <div
                          key={opt.id}
                          className={`p-4 rounded-xl border ${
                            isSpecial15g
                              ? 'sm:col-span-2 border-[#FBB040] bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7]/60 shadow-xs'
                              : isConfirmed
                                ? 'border-[#F25C2A]/60 bg-[#FFF4E0]/45'
                                : 'border-[#E2E8F0] bg-white'
                          } space-y-1.5`}
                        >
                          {isSpecial15g && (
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#0B2149] text-[#FBB040] mb-1">
                              <MedalIcon className="w-3 h-3 text-[#FBB040]" />
                              <span>Special Product Edition</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#0B2149]">
                              {opt.formatName}
                            </span>
                            <span
                              className={`text-xs font-bold px-2 py-0.5 rounded text-[10px] shrink-0 ${
                                isSpecial15g
                                  ? 'bg-[#FBB040] text-[#0B2149]'
                                  : 'bg-[#0B2149] text-[#FBB040]'
                              }`}
                            >
                              {opt.size}
                            </span>
                          </div>
                          {opt.description && (
                            <p className="text-[11px] text-[#475569] leading-relaxed">
                              {opt.description}
                            </p>
                          )}
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            {opt.netWeight && (
                              <p className="text-[11px] font-semibold text-[#0B2149]">
                                Net Weight: {opt.netWeight}
                              </p>
                            )}
                            {isSpecial15g && (
                              <Link
                                href={`/contact?product=${product.slug}&pack=15g`}
                                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#D94E1B] hover:text-[#0B2149] transition-colors"
                              >
                                <span>Order / Quote 15 g Special</span>
                                <ArrowRightIcon className="w-3 h-3" />
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {product.packagingFormatsSummary && (
                    <p className="text-xs text-[#64748B] italic pt-1">
                      Note: {product.packagingFormatsSummary}
                    </p>
                  )}
                </div>

                {/* Product Benefits & Features List */}
                {product.features.length > 0 && (
                  <div className="space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                      Key Product &amp; Label Details
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {product.features.map((feat, i) => (
                        <div key={i} className="group flex items-start gap-2.5 text-xs sm:text-sm text-[#475569]">
                          <CheckCircleIcon className="w-4 h-4 text-[#D94E1B] shrink-0 mt-0.5 icon-emblem" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technical Specifications Grid */}
                {Object.keys(product.specifications).length > 0 && (
                  <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-6 space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                      Packaging Specifications &amp; Composition
                    </h3>
                    <div className="divide-y divide-[#E2E8F0] text-xs sm:text-sm">
                      {Object.entries(product.specifications).map(([key, val]) => (
                        <div key={key} className="py-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4">
                          <span className="font-semibold text-[#0B2149] shrink-0">{key}</span>
                          <span className="text-[#475569] sm:text-right">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Direct Action Buttons */}
                <div className="pt-2 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                  <Link
                    href={`/contact?product=${product.slug}`}
                    className="group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-8 rounded-md bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold hover:bg-[#14356B] active:scale-[0.985] transition-all shadow-xs"
                  >
                    <span>Request Quotation for {product.name}</span>
                    <ArrowRightIcon className="w-4 h-4 text-[#FBB040] shrink-0" />
                  </Link>

                  {isSpecial15gProduct && (
                    <Link
                      href={`/contact?product=${product.slug}&pack=15g`}
                      className="group min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-md bg-[#FBB040] text-[#0B2149] text-sm font-bold hover:bg-[#F59E0B] active:scale-[0.985] transition-all shadow-xs"
                    >
                      <MedalIcon className="w-4 h-4 text-[#0B2149] shrink-0" />
                      <span>Quote 15 g Special Sachet</span>
                    </Link>
                  )}

                  {product.downloadSheetUrl && (
                    <a
                      href={product.downloadSheetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md border border-[#CBD5E1] text-[#0B2149] text-sm font-semibold hover:bg-[#EEF4FF] active:scale-[0.985] transition-all"
                    >
                      <FileTextIcon className="w-4 h-4 text-[#D94E1B] shrink-0" />
                      <span>{product.downloadSheetTitle || 'Download Specification Sheet'}</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Full Editorial Description */}
            <div className="mt-10 sm:mt-16 pt-8 sm:pt-12 border-t border-[#E2E8F0] max-w-4xl space-y-3 sm:space-y-4">
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0B2149]">
                Product Overview &amp; Application Notes
              </h3>
              <div className="text-sm sm:text-base text-[#475569] leading-relaxed space-y-4 whitespace-pre-line">
                {product.fullDescription}
              </div>
            </div>

            {/* Related Products Section */}
            {relatedProducts.length > 0 && (
              <div className="mt-12 sm:mt-20 pt-8 sm:pt-12 border-t border-[#E2E8F0]">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 sm:mb-8">
                  <div className="space-y-1">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B]">
                      {isBakingPowder ? 'Companion Pack Sizes & Range' : 'Related Products'}
                    </span>
                    <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#0B2149]">
                      {isBakingPowder
                        ? 'Related Baking Powder Packs & Haire Products'
                        : 'Related Products from Haire Trading PLC'}
                    </h3>
                  </div>
                  <Link
                    href="/products"
                    className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0B2149] hover:text-[#D94E1B] transition-colors shrink-0"
                  >
                    <span>Browse Full Catalog</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {relatedProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      id={p.id}
                      name={p.name}
                      slug={p.slug}
                      shortDescription={p.shortDescription}
                      categoryName={p.categoryName}
                      imageUrl={p.primaryImage}
                      imageAlt={p.images[0]?.altText}
                      packagingFormatsSummary={p.packagingFormatsSummary}
                      packagingOptions={p.packagingOptions}
                      isFeatured={p.isFeatured}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
