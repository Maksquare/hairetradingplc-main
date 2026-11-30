import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Package,
  ShieldCheck,
} from 'lucide-react';
import type { ProductDto } from '@/lib/services/products';

interface SingleCategoryShowcaseProps {
  product: ProductDto;
  variant: 'navy-spotlight' | 'editorial-reversed';
}

export function SingleCategoryShowcase({
  product,
  variant,
}: SingleCategoryShowcaseProps) {
  const specEntries = Object.entries(product.specifications || {});
  const highlightFeatures = (product.features || []).slice(0, 4);
  const packSizes =
    product.packagingOptions.length > 0
      ? product.packagingOptions.map((pk) => pk.size).join(' • ')
      : product.packagingFormatsSummary || 'Commercial Pack';

  if (variant === 'navy-spotlight') {
    const primarySpecs = specEntries.slice(0, 4);

    return (
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#071633] via-[#0B2149] to-[#12336B] border border-[#1E468A] text-[#F8FAFC] shadow-xl">
        {/* Subtle geometric arc echo */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(59,118,246,0.18)_0%,rgba(251,176,64,0.08)_45%,transparent_72%)] blur-2xl"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch relative z-10">
          {/* Left 5 Columns: Luminous Pedestal Product Stage */}
          <div className="lg:col-span-5 relative p-8 sm:p-10 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#1E468A]/80 bg-[#071633]/35">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 sm:w-72 sm:h-72 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.22)_0%,rgba(59,118,246,0.16)_48%,transparent_75%)] blur-xl"
              aria-hidden="true"
            />

            <Link
              href={`/products/${product.slug}`}
              className="group relative w-60 h-60 sm:w-72 sm:h-72 block focus-visible:outline-2 focus-visible:outline-[#FBB040] rounded-2xl"
              aria-label={`Inspect ${product.name}`}
            >
              <Image
                src={product.primaryImage}
                alt={product.images[0]?.altText || `${product.name} packaging`}
                fill
                sizes="(max-width: 640px) 240px, 288px"
                className="object-contain drop-shadow-[0_24px_30px_rgba(3,10,28,0.65)] transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </Link>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2 relative z-10">
              {product.packagingOptions.map((opt) => (
                <span
                  key={opt.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14356B] border border-[#1E468A] text-xs font-semibold text-[#FBB040]"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>
                    {opt.formatName} • {opt.size}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Right 7 Columns: Formulation Specs, Highlights & Commercial CTAs */}
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#FBB040]">
                  <span>{product.categoryName}</span>
                </span>
                <span className="px-2.5 py-0.5 rounded bg-[#14356B] border border-[#1E468A] text-[10px] font-semibold text-[#CBD5E1]">
                  {packSizes}
                </span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#F8FAFC] leading-tight">
                <Link
                  href={`/products/${product.slug}`}
                  className="hover:text-[#FBB040] transition-colors"
                >
                  {product.name}
                </Link>
              </h3>

              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-2xl">
                {product.shortDescription}
              </p>
            </div>

            {/* Verified Spec Bento Tiles */}
            {primarySpecs.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {primarySpecs.map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-xl bg-[#14356B]/70 border border-[#1E468A] px-4 py-3 space-y-1"
                  >
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-[#75ABFF]">
                      {label}
                    </span>
                    <span className="block text-xs sm:text-sm font-medium text-[#F8FAFC] leading-snug">
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Key Product Highlights */}
            {highlightFeatures.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {highlightFeatures.map((feat, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-xs text-[#CBD5E1] leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Action Bar */}
            <div className="pt-4 border-t border-[#1E468A]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href={`/products/${product.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#FBB040] text-[#0B2149] text-xs sm:text-sm font-bold hover:bg-[#F59E0B] transition-colors shadow-xs"
                >
                  <span>Full Specifications</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href={`/contact?product=${product.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#75ABFF]/40 text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-[#14356B] transition-colors"
                >
                  <span>Request Bulk Quote</span>
                  <ArrowUpRight className="w-4 h-4 text-[#FBB040]" />
                </Link>
              </div>

              {product.storageInstructions && (
                <div className="flex items-center gap-1.5 text-[11px] text-[#CBD5E1]/90">
                  <ShieldCheck className="w-4 h-4 text-[#75ABFF] shrink-0" />
                  <span>{product.storageInstructions}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Variant B: Light Editorial Asymmetric Spread (Content Left, Stage Right)
  const specRows = specEntries.slice(0, 6);

  return (
    <div className="rounded-3xl overflow-hidden bg-white border border-[#E2E8F0] shadow-lg grid grid-cols-1 lg:grid-cols-12 items-stretch">
      {/* Left 7 Columns: Editorial Narrative & Technical Spec Sheet */}
      <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-between space-y-6 order-2 lg:order-1">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#D94E1B]">
              {product.categoryName}
            </span>
            <span className="h-1 w-1 rounded-full bg-[#CBD5E1]" />
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFF4E0] border border-[#FBB040]/50 text-[#D94E1B] text-[10px] font-bold">
              {packSizes}
            </span>
          </div>

          <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0B2149] leading-tight">
            <Link
              href={`/products/${product.slug}`}
              className="hover:text-[#2563EB] transition-colors"
            >
              {product.name}
            </Link>
          </h3>

          <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl">
            {product.shortDescription}
          </p>
        </div>

        {/* Highlight Checklist */}
        {highlightFeatures.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {highlightFeatures.map((feat, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#0F172A] leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        )}

        {/* Label Specification Grid */}
        {specRows.length > 0 && (
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#EEF4FF]/45 p-5">
            <h4 className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#0B2149] mb-3">
              Label &amp; Nutrition Specifications
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
              {specRows.map(([key, val]) => (
                <div
                  key={key}
                  className="flex items-baseline justify-between gap-3 border-b border-[#E2E8F0]/80 pb-1.5"
                >
                  <span className="font-semibold text-[#0B2149] shrink-0">{key}</span>
                  <span className="text-[#475569] text-right truncate" title={val}>
                    {val}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Footer */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0B2149] text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-[#14356B] transition-colors shadow-xs"
            >
              <span>Inspect Packaging &amp; Specs</span>
              <ArrowRight className="w-4 h-4 text-[#FBB040]" />
            </Link>

            <Link
              href={`/contact?product=${product.slug}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#CBD5E1] text-[#0B2149] text-xs sm:text-sm font-semibold hover:bg-[#EEF4FF] hover:border-[#2563EB] transition-colors"
            >
              <span>Inquire for Supply</span>
              <ArrowUpRight className="w-4 h-4 text-[#D94E1B]" />
            </Link>
          </div>
        </div>
      </div>

      {/* Right 5 Columns: Warm Sun & Cobalt Contrast Display Stage */}
      <div className="lg:col-span-5 relative p-8 sm:p-10 flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF4FF] via-[#F8FAFC] to-[#FFF4E0]/80 border-b lg:border-b-0 lg:border-l border-[#E2E8F0] order-1 lg:order-2">
        {/* Subtle geometric framing circle */}
        <div
          className="pointer-events-none absolute w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-[#2563EB]/15 bg-white/60"
          aria-hidden="true"
        />

        <Link
          href={`/products/${product.slug}`}
          className="group relative w-60 h-60 sm:w-72 sm:h-72 block focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-2xl"
          aria-label={`Inspect ${product.name}`}
        >
          <Image
            src={product.primaryImage}
            alt={product.images[0]?.altText || `${product.name} packaging`}
            fill
            sizes="(max-width: 640px) 240px, 288px"
            className="object-contain drop-shadow-xl transition-transform duration-500 group-hover:scale-[1.04]"
          />
        </Link>

        {/* Bottom Storage & Pack Weight Tag */}
        <div className="mt-6 w-full max-w-xs space-y-2 relative z-10">
          {product.packagingOptions.map((opt) => (
            <div
              key={opt.id}
              className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-white border border-[#E2E8F0] shadow-2xs text-xs"
            >
              <span className="font-bold text-[#0B2149] flex items-center gap-1.5">
                <Package className="w-3.5 h-3.5 text-[#D94E1B]" />
                <span>{opt.formatName}</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-[#0B2149] text-[#FBB040] font-bold text-[10px]">
                {opt.size}
              </span>
            </div>
          ))}
          {product.storageInstructions && (
            <p className="text-[11px] text-[#475569] text-center pt-1 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <span>{product.storageInstructions}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
