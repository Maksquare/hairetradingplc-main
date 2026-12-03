import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckCircleIcon,
  PackageIcon,
  ShieldCheckIcon,
} from '@/components/icons/AppIcons';
import type { ProductDto } from '@/lib/services/products';

interface SingleCategoryShowcaseProps {
  product: ProductDto;
  variant: 'navy-spotlight' | 'editorial-reversed';
}

interface EditorialPalette {
  container: string;
  topAccentBar: string | null;
  categoryLabel: string;
  dot: string;
  packPill: string;
  titleLink: string;
  bodyText: string;
  featureCard: string;
  featureIcon: string;
  featureText: string;
  specCard: string;
  specHeading: string;
  specDivider: string;
  specKey: string;
  specValue: string;
  primaryBtn: string;
  primaryBtnIcon: string;
  secondaryBtn: string;
  secondaryBtnIcon: string;
  stageBg: string;
  stageGlow: string | null;
  stageRing: string;
  stageOuterOrbit: string | null;
  stageImageShadow: string;
  packCard: string;
  packCardLabel: string;
  packCardIcon: string;
  packCardBadge: string;
  storageText: string;
  storageIcon: string;
}

const EDITORIAL_THEMES: Record<'default' | 'harvest', EditorialPalette> = {
  default: {
    container: 'bg-white border border-[#E2E8F0] shadow-lg',
    topAccentBar: null,
    categoryLabel: 'text-[#D94E1B]',
    dot: 'bg-[#CBD5E1]',
    packPill: 'bg-[#FFF4E0] border border-[#FBB040]/50 text-[#D94E1B]',
    titleLink: 'text-[#0B2149] hover:text-[#2563EB]',
    bodyText: 'text-[#475569]',
    featureCard: 'bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB]/40',
    featureIcon: 'text-[#2563EB]',
    featureText: 'text-[#0F172A]',
    specCard: 'border-[#E2E8F0] bg-[#EEF4FF]/45',
    specHeading: 'text-[#0B2149]',
    specDivider: 'border-[#E2E8F0]/80',
    specKey: 'text-[#0B2149]',
    specValue: 'text-[#475569]',
    primaryBtn: 'bg-[#0B2149] text-[#F8FAFC] hover:bg-[#14356B]',
    primaryBtnIcon: 'text-[#FBB040]',
    secondaryBtn: 'border-[#CBD5E1] text-[#0B2149] hover:bg-[#EEF4FF] hover:border-[#2563EB]',
    secondaryBtnIcon: 'text-[#D94E1B]',
    stageBg: 'bg-gradient-to-br from-[#EEF4FF] via-[#F8FAFC] to-[#FFF4E0]/80 border-b lg:border-b-0 lg:border-l border-[#E2E8F0]',
    stageGlow: null,
    stageRing: 'border-[#2563EB]/15 bg-white/60',
    stageOuterOrbit: null,
    stageImageShadow: 'drop-shadow-xl',
    packCard: 'bg-white border border-[#E2E8F0]',
    packCardLabel: 'text-[#0B2149]',
    packCardIcon: 'text-[#D94E1B]',
    packCardBadge: 'bg-[#0B2149] text-[#FBB040]',
    storageText: 'text-[#475569]',
    storageIcon: 'text-[#2563EB]',
  },
  // Authentic SUM Corn Starch packaging palette: Maize Gold, Leaf Emerald, SUM Crimson, Pure Starch White
  harvest: {
    container:
      'bg-gradient-to-br from-[#FFFDF4] via-white to-[#F2FAF0] border border-[#C5DEC0] shadow-[0_24px_60px_-15px_rgba(15,82,40,0.16)]',
    topAccentBar: 'h-1.5 w-full bg-gradient-to-r from-[#15803D] via-[#FACC15] to-[#DC2626]',
    categoryLabel: 'text-[#B91C1C]',
    dot: 'bg-[#16A34A]/45',
    packPill: 'bg-[#FEF08A]/80 border border-[#EAB308]/75 text-[#0F4C25]',
    titleLink: 'text-[#0F4C25] hover:text-[#15803D]',
    bodyText: 'text-[#2E4435]',
    featureCard:
      'bg-[#F3FAF1] border border-[#CDE3C8] hover:border-[#16A34A]/60 hover:bg-[#E9F7E6] hover:-translate-y-0.5',
    featureIcon: 'text-[#15803D]',
    featureText: 'text-[#132B1D]',
    specCard:
      'border-[#C5DEC0] bg-gradient-to-br from-[#FEFCE8]/90 via-[#F8FDF6] to-[#ECFDF3]/90',
    specHeading: 'text-[#0F4C25]',
    specDivider: 'border-[#CFE4CA]/85',
    specKey: 'text-[#0F4C25]',
    specValue: 'text-[#2E4435]',
    primaryBtn:
      'bg-[#0F4C25] text-[#FFFDF5] hover:bg-[#146331] shadow-[0_10px_22px_-8px_rgba(15,76,37,0.48)]',
    primaryBtnIcon: 'text-[#FACC15]',
    secondaryBtn:
      'border-[#B8D6B0] bg-white text-[#0F4C25] hover:bg-[#FEF9C3]/80 hover:border-[#EAB308]',
    secondaryBtnIcon: 'text-[#DC2626]',
    stageBg:
      'bg-gradient-to-br from-[#FEF08A]/55 via-[#FFFDF2] to-[#DCFCE7]/90 border-b lg:border-b-0 lg:border-l border-[#C5DEC0]',
    stageGlow:
      'bg-[radial-gradient(circle,rgba(250,204,21,0.34)_0%,rgba(22,163,74,0.16)_52%,transparent_74%)]',
    stageRing:
      'border-2 border-[#EAB308]/45 bg-[radial-gradient(circle,rgba(255,255,255,0.96)_48%,rgba(236,253,243,0.78)_100%)] shadow-[0_14px_38px_-12px_rgba(22,163,74,0.24)]',
    stageOuterOrbit: 'border border-dashed border-[#15803D]/25',
    stageImageShadow: 'drop-shadow-[0_24px_30px_rgba(15,76,37,0.28)]',
    packCard: 'bg-white/95 border border-[#C5DEC0] hover:border-[#16A34A]/60',
    packCardLabel: 'text-[#0F4C25]',
    packCardIcon: 'text-[#DC2626]',
    packCardBadge: 'bg-[#0F4C25] text-[#FACC15]',
    storageText: 'text-[#1F412C]',
    storageIcon: 'text-[#15803D]',
  },
};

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
      <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-br from-[#071633] via-[#0B2149] to-[#12336B] border border-[#1E468A] text-[#F8FAFC] shadow-xl">
        {/* Subtle geometric arc echo */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-[radial-gradient(circle,rgba(59,118,246,0.18)_0%,rgba(251,176,64,0.08)_45%,transparent_72%)] blur-2xl"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch relative z-10">
          {/* Left 5 Columns: Luminous Pedestal Product Stage */}
          <div className="lg:col-span-5 relative p-6 sm:p-10 flex flex-col items-center justify-center border-b lg:border-b-0 lg:border-r border-[#1E468A]/80 bg-[#071633]/35">
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 sm:w-72 sm:h-72 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.22)_0%,rgba(59,118,246,0.16)_48%,transparent_75%)] blur-xl"
              aria-hidden="true"
            />

            <Link
              href={`/products/${product.slug}`}
              className="group relative w-48 h-48 sm:w-64 sm:h-64 lg:w-72 lg:h-72 block focus-visible:outline-2 focus-visible:outline-[#FBB040] rounded-2xl"
              aria-label={`Inspect ${product.name}`}
            >
              <Image
                src={product.primaryImage}
                alt={product.images[0]?.altText || `${product.name} packaging`}
                fill
                sizes="(max-width: 640px) 192px, 288px"
                className="object-contain drop-shadow-[0_24px_30px_rgba(3,10,28,0.65)] transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </Link>

            <div className="mt-5 sm:mt-6 flex flex-wrap items-center justify-center gap-2 relative z-10">
              {product.packagingOptions.map((opt) => (
                <span
                  key={opt.id}
                  className="group inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#14356B] border border-[#1E468A] text-xs font-semibold text-[#FBB040]"
                >
                  <PackageIcon className="w-3.5 h-3.5" />
                  <span>
                    {opt.formatName} • {opt.size}
                  </span>
                </span>
              ))}
            </div>
          </div>

          {/* Right 7 Columns: Formulation Specs, Highlights & Commercial CTAs */}
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5 sm:space-y-6">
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
                    className="group flex items-start gap-2 text-xs text-[#CBD5E1] leading-relaxed"
                  >
                    <CheckCircleIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Action Bar */}
            <div className="pt-4 border-t border-[#1E468A]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
                <Link
                  href={`/products/${product.slug}`}
                  className="group min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#FBB040] text-[#0B2149] text-xs sm:text-sm font-bold hover:bg-[#F59E0B] active:scale-[0.985] transition-all shadow-xs"
                >
                  <span>Full Specifications</span>
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
                <Link
                  href={`/contact?product=${product.slug}`}
                  className="group min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#75ABFF]/40 text-[#F8FAFC] text-xs sm:text-sm font-semibold hover:bg-[#14356B] active:scale-[0.985] transition-all"
                >
                  <span>Request Bulk Quote</span>
                  <ArrowUpRightIcon className="w-4 h-4 text-[#FBB040]" />
                </Link>
              </div>

              {product.storageInstructions && (
                <div className="group flex items-center gap-1.5 text-[11px] text-[#CBD5E1]/90">
                  <ShieldCheckIcon className="w-4 h-4 text-[#75ABFF] shrink-0" />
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
  const theme =
    product.slug === 'corn-starch' ? EDITORIAL_THEMES.harvest : EDITORIAL_THEMES.default;

  return (
    <div className={`rounded-2xl sm:rounded-3xl overflow-hidden ${theme.container}`}>
      {theme.topAccentBar && <div className={theme.topAccentBar} aria-hidden="true" />}

      <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left 7 Columns: Editorial Narrative & Technical Spec Sheet */}
        <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between space-y-5 sm:space-y-6 order-2 lg:order-1">
          <div className="space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`text-[11px] font-bold uppercase tracking-[0.18em] ${theme.categoryLabel}`}>
                {product.categoryName}
              </span>
              <span className={`h-1 w-1 rounded-full ${theme.dot}`} />
              <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${theme.packPill}`}>
                {packSizes}
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight">
              <Link
                href={`/products/${product.slug}`}
                className={`transition-colors ${theme.titleLink}`}
              >
                {product.name}
              </Link>
            </h3>

            <p className={`text-sm sm:text-base leading-relaxed max-w-2xl ${theme.bodyText}`}>
              {product.shortDescription}
            </p>
          </div>

          {/* Highlight Checklist */}
          {highlightFeatures.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {highlightFeatures.map((feat, idx) => (
                <div
                  key={idx}
                  className={`group flex items-start gap-2.5 p-3 rounded-xl text-xs leading-relaxed transition-all duration-200 ${theme.featureCard} ${theme.featureText}`}
                >
                  <CheckCircleIcon className={`w-4 h-4 shrink-0 mt-0.5 icon-emblem ${theme.featureIcon}`} />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          )}

          {/* Label Specification Grid */}
          {specRows.length > 0 && (
            <div className={`rounded-2xl border p-4 sm:p-5 ${theme.specCard}`}>
              <h4 className={`text-[10px] font-bold uppercase tracking-[0.16em] mb-3 ${theme.specHeading}`}>
                Label &amp; Nutrition Specifications
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                {specRows.map(([key, val]) => (
                  <div
                    key={key}
                    className={`flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-3 border-b pb-1.5 ${theme.specDivider}`}
                  >
                    <span className={`font-semibold shrink-0 ${theme.specKey}`}>{key}</span>
                    <span className={`sm:text-right sm:truncate ${theme.specValue}`} title={val}>
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
              <Link
                href={`/products/${product.slug}`}
                className={`group min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-xs sm:text-sm font-semibold active:scale-[0.985] transition-all shadow-xs ${theme.primaryBtn}`}
              >
                <span>Inspect Packaging &amp; Specs</span>
                <ArrowRightIcon className={`w-4 h-4 ${theme.primaryBtnIcon}`} />
              </Link>

              <Link
                href={`/contact?product=${product.slug}`}
                className={`group min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border text-xs sm:text-sm font-semibold active:scale-[0.985] transition-all ${theme.secondaryBtn}`}
              >
                <span>Inquire for Supply</span>
                <ArrowUpRightIcon className={`w-4 h-4 ${theme.secondaryBtnIcon}`} />
              </Link>
            </div>
          </div>
        </div>

        {/* Right 5 Columns: Packaging Display Stage */}
        <div
          className={`lg:col-span-5 relative p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center order-1 lg:order-2 overflow-hidden ${theme.stageBg}`}
        >
          {theme.stageGlow && (
            <div
              className={`pointer-events-none absolute w-60 h-60 sm:w-80 sm:h-80 rounded-full blur-2xl ${theme.stageGlow}`}
              aria-hidden="true"
            />
          )}

          {theme.stageOuterOrbit && (
            <div
              className={`pointer-events-none absolute w-60 h-60 sm:w-80 sm:h-80 rounded-full ${theme.stageOuterOrbit}`}
              aria-hidden="true"
            />
          )}

          {/* Subtle geometric framing circle */}
          <div
            className={`pointer-events-none absolute w-52 h-52 sm:w-72 sm:h-72 rounded-full ${theme.stageRing}`}
            aria-hidden="true"
          />

          <Link
            href={`/products/${product.slug}`}
            className="group relative w-44 h-44 sm:w-64 sm:h-64 lg:w-72 lg:h-72 block focus-visible:outline-2 focus-visible:outline-[#15803D] rounded-2xl"
            aria-label={`Inspect ${product.name}`}
          >
            <Image
              src={product.primaryImage}
              alt={product.images[0]?.altText || `${product.name} packaging`}
              fill
              sizes="(max-width: 640px) 176px, (max-width: 1024px) 256px, 288px"
              className={`object-contain transition-transform duration-500 ease-out group-hover:scale-[1.06] group-hover:-translate-y-1 ${theme.stageImageShadow}`}
            />
          </Link>

          {/* Bottom Storage & Pack Weight Tag */}
          <div className="mt-6 w-full max-w-xs space-y-2 relative z-10">
            {product.packagingOptions.map((opt) => (
              <div
                key={opt.id}
                className={`group flex items-center justify-between px-3.5 py-2 rounded-xl shadow-2xs text-xs transition-colors ${theme.packCard}`}
              >
                <span className={`font-bold flex items-center gap-1.5 ${theme.packCardLabel}`}>
                  <PackageIcon className={`w-3.5 h-3.5 ${theme.packCardIcon}`} />
                  <span>{opt.formatName}</span>
                </span>
                <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${theme.packCardBadge}`}>
                  {opt.size}
                </span>
              </div>
            ))}
            {product.storageInstructions && (
              <p className={`group text-[11px] text-center pt-1 flex items-center justify-center gap-1.5 ${theme.storageText}`}>
                <ShieldCheckIcon className={`w-3.5 h-3.5 shrink-0 ${theme.storageIcon}`} />
                <span>{product.storageInstructions}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
