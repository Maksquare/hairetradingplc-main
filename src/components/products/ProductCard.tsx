import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRightIcon, MedalIcon, PackageIcon, ScalesIcon } from '@/components/icons/AppIcons';

interface PackagingOption {
  formatName: string;
  size: string;
}

interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  categoryName: string;
  imageUrl?: string;
  imageAlt?: string;
  packagingFormatsSummary?: string | null;
  packagingOptions?: PackagingOption[];
  isFeatured?: boolean;
}

export function ProductCard({
  name,
  slug,
  shortDescription,
  categoryName,
  imageUrl = '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png',
  imageAlt,
  packagingFormatsSummary,
  packagingOptions = [],
}: ProductCardProps) {
  const isSpecial15gProduct = slug === 'baking-powder-15g';
  const confirmedSizes = ['15 g', '100 g', '500 g', '10 g', '400 g'];

  const topWeightBadge = isSpecial15gProduct
    ? '15g • Special Product'
    : slug === 'baking-powder-100g'
      ? '100 g Retail Box'
      : slug === 'baking-powder-500g'
        ? '500 g Bakery Box'
        : null;

  return (
    <div
      className={`card-luxury group relative h-full flex flex-col bg-white border rounded-2xl overflow-hidden ${
        isSpecial15gProduct
          ? 'border-[#FBB040] ring-1 ring-[#FBB040]/40'
          : slug.startsWith('baking-powder')
            ? 'border-[#F25C2A]/50 hover:border-[#D94E1B]/60'
            : 'border-[#E2E8F0] hover:border-[#2563EB]/45'
      }`}
    >
      {/* Uniform Top Bar */}
      <div className="px-5 pt-4 pb-2.5 sm:px-6 sm:pt-5 sm:pb-3 min-h-[46px] sm:min-h-[52px] flex items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#D94E1B] truncate">
          {categoryName}
        </span>
        {topWeightBadge && (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
              isSpecial15gProduct
                ? 'bg-[#0B2149] text-[#FBB040] border border-[#FBB040]/50'
                : 'bg-[#0B2149] text-[#F8FAFC] border border-[#1E468A]'
            }`}
          >
            {isSpecial15gProduct ? (
              <MedalIcon className="w-3.5 h-3.5 text-[#FBB040]" />
            ) : (
              <ScalesIcon className="w-3.5 h-3.5 text-[#FBB040]" />
            )}
            <span>{topWeightBadge}</span>
          </span>
        )}
      </div>

      {/* Uniform Square Product Image Frame */}
      <div className="relative h-52 sm:h-60 w-full px-5 sm:px-6 py-4 flex items-center justify-center bg-gradient-to-b from-[#F8FAFC] to-[#EEF4FF]/60 border-y border-[#E2E8F0]/60 overflow-hidden shrink-0">
        <div className="relative w-40 h-40 sm:w-48 sm:h-48 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045] group-hover:-translate-y-1 drop-shadow-lg">
          <Image
            src={imageUrl}
            alt={imageAlt || `${name} packaging format from Haire Trading PLC`}
            fill
            className="object-contain"
            sizes="(max-width: 640px) 160px, 192px"
          />
        </div>
      </div>

      {/* Card Content & Details */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col">
        <div className="space-y-2 mb-4 sm:mb-5">
          <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-[#0B2149] group-hover:text-[#2563EB] transition-colors line-clamp-2 sm:min-h-[3.5rem]">
            <Link href={`/products/${slug}`} className="focus:outline-hidden">
              <span className="absolute inset-0" aria-hidden="true" />
              {name}
            </Link>
          </h3>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed line-clamp-3 sm:min-h-[3.75rem]">
            {shortDescription}
          </p>
        </div>

        {/* Packaging Highlights */}
        <div className="mt-auto pt-3.5 sm:pt-4 border-t border-[#E2E8F0] space-y-2 sm:min-h-[84px]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B2149]">
            <PackageIcon className="w-3.5 h-3.5 text-[#D94E1B]" />
            <span>Packaging Formats:</span>
          </div>

          {packagingOptions.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {packagingOptions.map((opt, idx) => {
                const isSpecial15g = isSpecial15gProduct && opt.size.includes('15 g');
                const isConfirmed = confirmedSizes.some((s) => opt.size.includes(s));
                return (
                  <span
                    key={idx}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium ${
                      isSpecial15g
                        ? 'bg-[#FBB040] text-[#0B2149] font-bold border border-[#D97706]/40 shadow-2xs'
                        : isConfirmed
                          ? 'bg-[#0B2149] text-[#F8FAFC] font-semibold'
                          : 'bg-[#EEF4FF] text-[#0B2149] border border-[#CBD5E1]'
                    }`}
                  >
                    {isSpecial15g && <MedalIcon className="w-3 h-3 text-[#0B2149] shrink-0" />}
                    <span>{opt.formatName}</span>
                  </span>
                );
              })}
            </div>
          ) : (
            <p className="text-[11px] text-[#64748B] italic">
              {packagingFormatsSummary || 'Configurable wholesale formats'}
            </p>
          )}
        </div>

        {/* Action Link Footer */}
        <div className="pt-3.5 mt-3.5 sm:pt-4 sm:mt-4 min-h-[44px] flex items-center justify-between text-xs font-semibold text-[#0B2149] border-t border-[#E2E8F0]/70">
          <span>View Specifications &amp; Inquire</span>
          <div className="w-7 h-7 rounded-full bg-[#EEF4FF] border border-[#CBD5E1] flex items-center justify-center text-[#0B2149] group-hover:bg-[#0B2149] group-hover:border-[#0B2149] group-hover:text-[#FBB040] group-hover:scale-105 transition-all duration-200">
            <ArrowUpRightIcon className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
