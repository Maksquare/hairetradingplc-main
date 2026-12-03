import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRightIcon,
  PhoneIcon,
  PackageCheckIcon,
  ShieldCheckIcon,
} from '@/components/icons/AppIcons';
import type { ProductDto } from '@/lib/services/products';
import { resolveBrandLogoVariant } from '@/lib/section-media';

interface PortfolioDispatchCardProps {
  products: ProductDto[];
  phoneString: string;
  logoUrl?: string;
  logoAlt?: string;
  isWide?: boolean;
}

function getCompactPackLabel(product: ProductDto): string {
  const valid = product.packagingOptions.filter(
    (o) => !o.size.toLowerCase().includes('confirm')
  );
  if (valid.length === 0) return 'Wholesale Box';
  if (valid.length > 1) {
    const parseGrams = (val: string) => {
      const m = val.match(/\d+/);
      return m ? Number(m[0]) : 9999;
    };
    return [...valid]
      .sort((a, b) => parseGrams(a.size) - parseGrams(b.size))
      .map((o) => o.size.replace(' ', ''))
      .join(' • ');
  }
  return valid[0].size;
}

export function PortfolioDispatchCard({
  products,
  phoneString,
  logoUrl = '/logo/hwhite@4x.png',
  logoAlt = 'Haire Trading PLC',
  isWide = false,
}: PortfolioDispatchCardProps) {
  const displayLogoUrl = resolveBrandLogoVariant(logoUrl, 'white');
  const phones = phoneString
    .split(/[\/,]+/)
    .map((p) => p.trim())
    .filter(Boolean)
    .slice(0, 2);

  // Pull up to 6 products when card spans 2 columns (or 4 when single-column)
  const packTiles = products
    .filter((p) =>
      p.packagingOptions.some((o) => !o.size.toLowerCase().includes('confirm'))
    )
    .slice(0, isWide ? 6 : 4);

  return (
    <div className="relative h-full flex flex-col bg-gradient-to-br from-[#071633] via-[#0B2149] to-[#12336B] border border-[#1E468A] text-[#F8FAFC] rounded-2xl overflow-hidden shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      {/* Decorative soft corner glow */}
      <div
        className="pointer-events-none absolute -right-14 -top-14 w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(59,118,246,0.22)_0%,rgba(251,176,64,0.08)_55%,transparent_75%)] blur-xl"
        aria-hidden="true"
      />

      {/* Top Bar — matched height to ProductCard */}
      <div className="px-5 pt-4 pb-2.5 sm:px-6 sm:pt-5 sm:pb-3 min-h-[46px] sm:min-h-[52px] flex items-center justify-between gap-2 relative z-10">
        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#FBB040] truncate">
          Direct Supply Desk
        </span>
        <span className="group/badge inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#14356B] border border-[#1E468A] text-[#93C5FD] shrink-0">
          <ShieldCheckIcon className="w-3.5 h-3.5 text-[#FBB040]" />
          Addis Ababa • ETH
        </span>
      </div>

      {/* Middle Panel — Brand Crest + Verified Pack Size Quick-Reference */}
      <div className="relative min-h-[14.5rem] sm:min-h-[15rem] w-full px-5 sm:px-6 py-4 sm:py-5 flex flex-col justify-between gap-3.5 bg-[#071633]/45 border-y border-[#1E468A]/80 overflow-hidden shrink-0 z-10">
        <div className="flex items-center justify-between gap-3">
          <div
            className={`relative shrink-0 ${
              isWide
                ? 'h-14 w-[78px] sm:h-16 sm:w-[90px]'
                : 'h-12 w-[68px] sm:h-14 sm:w-[78px]'
            }`}
          >
            <Image
              src={displayLogoUrl}
              alt={logoAlt}
              fill
              sizes="(max-width: 640px) 78px, 90px"
              className="object-contain drop-shadow-[0_4px_14px_rgba(3,10,28,0.65)]"
            />
          </div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#CBD5E1]/90 flex items-center gap-1.5 text-right">
            <PackageCheckIcon className="w-3.5 h-3.5 text-[#FBB040] shrink-0" />
            <span>Confirmed Pack Weights</span>
          </span>
        </div>

        {/* Interactive Pack Reference Grid */}
        <div className={`grid ${isWide ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2'} gap-2.5 my-auto pt-1 sm:pt-2`}>
          {packTiles.map((item) => (
            <Link
              key={item.id}
              href={`/products/${item.slug}`}
              className="group/tile min-h-[52px] rounded-xl bg-[#14356B]/75 border border-[#1E468A] hover:border-[#FBB040]/80 hover:bg-[#14356B] hover:-translate-y-0.5 active:scale-[0.985] p-2.5 transition-all flex flex-col justify-center"
            >
              <span className="block text-[11px] font-bold text-[#FBB040] group-hover/tile:text-white transition-colors truncate">
                {getCompactPackLabel(item)}
              </span>
              <span className="block text-[10px] text-[#CBD5E1] truncate mt-0.5">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Card Content & Direct Sales Action — matched vertical rhythm to ProductCard */}
      <div className="p-5 sm:p-6 flex-1 flex flex-col relative z-10">
        <div className="space-y-2 mb-4 sm:mb-5">
          <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-[#F8FAFC] sm:min-h-[3.5rem]">
            Wholesale Cartons &amp; Bakery Supply
          </h3>
          <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed sm:min-h-[3.75rem]">
            Direct pricing and nationwide dispatch support from Addis Ababa for bakeries, wholesalers, and retail stores.
          </p>
        </div>

        {/* Direct Phone Line Pills — matched height to ProductCard packaging block */}
        <div className="mt-auto pt-3.5 sm:pt-4 border-t border-[#1E468A]/80 space-y-2 sm:min-h-[84px]">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#F8FAFC]">
            <PhoneIcon className="w-3.5 h-3.5 text-[#FBB040]" />
            <span>Commercial Sales Lines:</span>
          </div>

          <div className="flex flex-wrap gap-2 sm:gap-1.5">
            {phones.map((num) => (
              <a
                key={num}
                href={`tel:${num.replace(/\s+/g, '')}`}
                className="inline-flex items-center min-h-[36px] px-3 py-1.5 sm:px-2.5 sm:py-1 rounded text-[11px] font-semibold bg-[#14356B] border border-[#1E468A] text-[#F8FAFC] hover:border-[#FBB040] hover:text-[#FBB040] transition-colors"
              >
                {num}
              </a>
            ))}
          </div>
        </div>

        {/* Action Link Footer */}
        <Link
          href="/contact"
          className="group/cta pt-3.5 mt-3.5 sm:pt-4 sm:mt-4 min-h-[44px] flex items-center justify-between text-xs font-semibold text-[#FBB040] hover:text-white border-t border-[#1E468A]/80 transition-colors"
        >
          <span>Request Commercial Quotation</span>
          <span className="w-7 h-7 rounded-full bg-[#FBB040] text-[#0B2149] flex items-center justify-center group-hover/cta:bg-white group-hover/cta:scale-105 transition-all duration-200">
            <ArrowUpRightIcon className="w-4 h-4" />
          </span>
        </Link>
      </div>
    </div>
  );
}
