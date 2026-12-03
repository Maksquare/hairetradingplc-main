'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  MedalIcon,
  ScalesIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  PackageIcon,
} from '@/components/icons/AppIcons';

interface PackScaleTier {
  id: '15g' | '100g' | '500g';
  weightLabel: string;
  shortTag: string;
  formatName: string;
  tierBadge: string;
  dosageNote: string;
  description: string;
  barWidthClass: string;
  isSpecial?: boolean;
  ctaLabel: string;
  ctaHref: string;
}

const PACK_SCALE_TIERS: PackScaleTier[] = [
  {
    id: '15g',
    weightLabel: '15 g',
    shortTag: 'Special',
    formatName: '15 g Sachet',
    tierBadge: 'Signature Special Product',
    dosageNote: 'Portioned directly for 500 g of flour',
    description:
      'Our flagship special product sachet — moisture-sealed and calibrated for 500 g of flour, delivering reliable rising power for Ethiopian retail counters, home baking, and everyday mandazis.',
    barWidthClass: 'w-1/3',
    isSpecial: true,
    ctaLabel: 'Request 15 g Special Quote',
    ctaHref: '/contact?product=baking-powder-15g&pack=15g',
  },
  {
    id: '100g',
    weightLabel: '100 g',
    shortTag: 'Box',
    formatName: '100 g Box',
    tierBadge: 'Pantry Carton Box',
    dosageNote: 'Multi-bake compact 100 g retail carton',
    description:
      'Resealable compact 100 g box built for frequent household bakers, cafes, and regional grocery distribution.',
    barWidthClass: 'w-2/3',
    ctaLabel: 'Explore 100 g Box',
    ctaHref: '/products/baking-powder-100g',
  },
  {
    id: '500g',
    weightLabel: '500 g',
    shortTag: 'Box',
    formatName: '500 g Box',
    tierBadge: 'Bakery Value Size',
    dosageNote: 'High-volume 500 g commercial box',
    description:
      'Heavy-duty 500 grammes carton built for commercial bakeries, pastry kitchens, hotels, and institutional bulk buyers.',
    barWidthClass: 'w-full',
    ctaLabel: 'Explore 500 g Box',
    ctaHref: '/products/baking-powder-500g',
  },
];

/**
 * Interactive 15 g Special Edition spotlight & 3-weight scale selector for
 * SUM Mandazy Baking Powder (15 g Special, 100 g, and 500 g).
 */
export function BakingPowderSpecialBanner() {
  const [selectedId, setSelectedId] = useState<PackScaleTier['id']>('15g');
  const activeIndex = PACK_SCALE_TIERS.findIndex((t) => t.id === selectedId);
  const activeTier = PACK_SCALE_TIERS[activeIndex] ?? PACK_SCALE_TIERS[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="mt-8 sm:mt-12 rounded-2xl bg-gradient-to-br from-[#14356B] via-[#0F2A57] to-[#081A3A] border border-[#FBB040]/40 p-5 sm:p-7 lg:p-8 shadow-xl relative overflow-hidden">
        {/* Top architectural gold hairline */}
        <div
          className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#FBB040] to-transparent opacity-80"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center">
          {/* Left Column (5 cols): Signature 15 g Special Crest & Story */}
          <div className="lg:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-[0.14em] bg-[#FBB040] text-[#0B2149] shadow-sm">
              <MedalIcon className="w-3.5 h-3.5 text-[#0B2149]" />
              <span>Special Product • 15 g Sachet</span>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-[#071633] border border-[#FBB040]/60 flex flex-col items-center justify-center shrink-0 shadow-inner">
                <span className="font-serif text-2xl sm:text-3xl font-bold text-[#FBB040] leading-none">
                  15g
                </span>
                <span className="mt-1 text-[9px] font-bold uppercase tracking-[0.18em] text-[#CBD5E1]">
                  Special
                </span>
              </div>

              <div className="space-y-1.5 min-w-0">
                <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#F8FAFC] leading-tight">
                  15 g Special Edition Baking Powder
                </h3>
                <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                  Portioned directly for 500 g of flour across Ethiopian retail counters and home kitchens — our signature single-use leavening sachet.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#071633]/85 border border-[#1E468A] text-[#F8FAFC]">
                <CheckCircleIcon className="w-3.5 h-3.5 text-[#FBB040] shrink-0" />
                1 Pack per 500 g Flour
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#071633]/85 border border-[#1E468A] text-[#F8FAFC]">
                <CheckCircleIcon className="w-3.5 h-3.5 text-[#FBB040] shrink-0" />
                Alcohol &amp; Animal-Free
              </span>
            </div>

            <div className="pt-1">
              <Link
                href="/contact?product=baking-powder-15g&pack=15g"
                className="group min-h-[44px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#FBB040] text-[#0B2149] font-bold text-xs sm:text-sm hover:bg-[#F59E0B] active:scale-[0.985] transition-all shadow-sm"
              >
                <span>Order / Quote 15 g Special</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Right Column (7 cols): Interactive 3-Weight Scale Selector */}
          <div className="lg:col-span-7 bg-[#071633]/70 border border-[#1E468A] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-[11px] sm:text-xs font-bold uppercase tracking-[0.15em] text-[#FBB040]">
                <ScalesIcon className="w-4 h-4 text-[#FBB040]" />
                <span>Pack Weight Scale Explorer</span>
              </div>
              <span className="text-[11px] text-[#94A3B8]">
                Select weight to inspect role &amp; sizing
              </span>
            </div>

            {/* 3-Weight Tab Bar */}
            <div
              role="tablist"
              aria-label="Baking powder packaging weights"
              className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-xl bg-[#0B2149] border border-[#1E468A]"
            >
              {PACK_SCALE_TIERS.map((tier) => {
                const isActive = tier.id === selectedId;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedId(tier.id)}
                    className={`relative min-h-[44px] px-3 py-2 rounded-lg text-left transition-colors focus-visible:outline-2 focus-visible:outline-[#FBB040] ${
                      isActive ? 'text-[#0B2149]' : 'text-[#CBD5E1] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="bakingScaleActiveTab"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-lg bg-[#FBB040] shadow-sm"
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex items-center justify-between gap-1.5">
                      <span className="font-serif text-sm font-bold leading-none">
                        {tier.weightLabel}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded ${
                          isActive
                            ? 'bg-[#0B2149]/15 text-[#0B2149]'
                            : tier.isSpecial
                              ? 'bg-[#FBB040]/20 text-[#FBB040]'
                              : 'bg-[#14356B] text-[#94A3B8]'
                        }`}
                      >
                        {tier.shortTag}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Tier Specification Card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTier.id}
                role="tabpanel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className="rounded-xl bg-[#0B2149]/95 border border-[#1E468A] p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {activeTier.isSpecial ? (
                      <MedalIcon className="w-5 h-5 text-[#FBB040] shrink-0" />
                    ) : (
                      <PackageIcon className="w-5 h-5 text-[#75ABFF] shrink-0" />
                    )}
                    <h4 className="font-serif text-lg font-bold text-[#F8FAFC]">
                      {activeTier.formatName}
                    </h4>
                  </div>

                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      activeTier.isSpecial
                        ? 'bg-[#FBB040] text-[#0B2149]'
                        : 'bg-[#14356B] text-[#FBB040] border border-[#1E468A]'
                    }`}
                  >
                    {activeTier.tierBadge}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                  {activeTier.description}
                </p>

                {/* Stepped Weight Progression Gauge */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-[#94A3B8]">
                    <span>{activeTier.dosageNote}</span>
                    <span className="font-semibold text-[#FBB040]">
                      Format {activeIndex + 1} of {PACK_SCALE_TIERS.length}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#071633] border border-[#1E468A] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        activeTier.isSpecial
                          ? 'bg-gradient-to-r from-[#FBB040] to-[#F59E0B]'
                          : 'bg-gradient-to-r from-[#75ABFF] to-[#FBB040]'
                      } ${activeTier.barWidthClass}`}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-[#1E468A] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-[11px] text-[#94A3B8]">
                    Corn Starch • Phosphate of Sodium • Bicarbonate of Soda
                  </span>
                  <Link
                    href={activeTier.ctaHref}
                    className="group inline-flex items-center gap-1.5 text-xs font-bold text-[#FBB040] hover:text-[#FCD34D] transition-colors"
                  >
                    <span>{activeTier.ctaLabel}</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
