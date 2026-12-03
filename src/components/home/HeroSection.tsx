'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRightIcon, CheckCircleIcon } from '@/components/icons/AppIcons';
import gsap from 'gsap';
import type { ProductDto } from '@/lib/services/products';
import type { HeroSliderSlide, SectionMediaMap } from '@/lib/section-media';
import { HeroProductSlider } from '@/components/home/HeroProductSlider';

interface HeroProps {
  headline: string;
  subheadline: string;
  products: ProductDto[];
  heroBannerImage?: string;
  heroBannerAlt?: string;
  customSlides?: HeroSliderSlide[];
  sectionMedia?: SectionMediaMap;
}

export function HeroSection({
  headline,
  subheadline,
  products,
  heroBannerImage,
  heroBannerAlt,
  customSlides,
  sectionMedia,
}: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const originRef = useRef<HTMLDivElement>(null);
  const visualsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out', clearProps: 'transform,opacity' } });

      tl.from(originRef.current, {
        opacity: 0,
        y: -8,
        duration: 0.45,
      })
        .from(
          headlineRef.current,
          {
            opacity: 0,
            y: 16,
            duration: 0.55,
          },
          '-=0.3'
        )
        .from(
          textRef.current,
          {
            opacity: 0,
            y: 12,
            duration: 0.5,
          },
          '-=0.35'
        )
        .from(
          ctaRef.current,
          {
            opacity: 0,
            y: 10,
            duration: 0.45,
          },
          '-=0.3'
        )
        .from(
          visualsRef.current,
          {
            opacity: 0,
            y: 18,
            duration: 0.6,
          },
          '-=0.4'
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden bg-gradient-to-br from-[#071633] via-[#0B2149] to-[#12336B] text-[#F8FAFC] pt-8 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-24 border-b border-[#1E468A]"
    >
      {heroBannerImage && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <Image
            src={heroBannerImage}
            alt={heroBannerAlt || ''}
            fill
            sizes="100vw"
            className="object-cover opacity-[0.18] mix-blend-luminosity"
          />
        </div>
      )}

      {/* Brand Sun Emblem & Concentric Orbital Architecture */}
      <div
        className="pointer-events-none absolute -right-24 -top-16 w-[380px] h-[380px] sm:-right-20 sm:-top-24 sm:w-[560px] sm:h-[560px] lg:-right-16 lg:-top-24 lg:w-[680px] lg:h-[680px] select-none"
        aria-hidden="true"
      >
        {/* Subtle studio halo centered behind the sun mark (strictly unclipped fade) */}
        <div className="absolute inset-[10%] rounded-full bg-[radial-gradient(closest-side,rgba(117,171,255,0.12)_0%,rgba(251,176,64,0.045)_48%,transparent_100%)]" />

        {/* Concentric orbital hairline rings framing the brand crest */}
        <svg
          className="absolute inset-0 w-full h-full opacity-[0.095]"
          viewBox="0 0 600 600"
          fill="none"
        >
          <circle cx="300" cy="300" r="286" stroke="#75ABFF" strokeWidth="1.15" />
          <circle
            cx="300"
            cy="300"
            r="242"
            stroke="#75ABFF"
            strokeWidth="1"
            strokeDasharray="4 9"
            className="hero-orbit-ring"
          />
          <circle cx="300" cy="300" r="196" stroke="#FBB040" strokeWidth="1.25" />
        </svg>

        {/* Official White Haire Sun & Horizon Icon Etched Into Concentric Space */}
        <div
          className="absolute inset-[20%] flex items-center justify-center opacity-[0.055] sm:opacity-[0.065]"
          style={{
            maskImage:
              'radial-gradient(closest-side, rgba(0,0,0,1) 45%, rgba(0,0,0,0.45) 75%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(closest-side, rgba(0,0,0,1) 45%, rgba(0,0,0,0.45) 75%, transparent 100%)',
          }}
        >
          <Image
            src="/logo/hiwhite@4x.png"
            alt=""
            fill
            sizes="(max-width: 640px) 220px, 380px"
            className="object-contain"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          {/* Left Column: High-Contrast Editorial Narrative */}
          <div className="lg:col-span-6 space-y-4 sm:space-y-6">
            <div ref={originRef} className="flex items-center gap-2.5 sm:gap-3">
              <span className="h-0.5 w-6 sm:w-8 bg-gradient-to-r from-[#F25C2A] to-[#FBB040] shrink-0" />
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#FBB040]">
                Manufactured in Addis Ababa, Ethiopia
              </span>
            </div>

            <h1
              ref={headlineRef}
              className="font-serif text-[1.95rem] leading-[1.12] sm:text-5xl lg:text-[3.35rem] font-bold tracking-[-0.02em] text-[#F8FAFC] sm:leading-[1.09] text-balance"
            >
              {headline}
            </h1>

            <p
              ref={textRef}
              className="text-sm sm:text-lg text-[#CBD5E1] leading-relaxed max-w-xl font-normal"
            >
              {subheadline}
            </p>

            <div ref={ctaRef} className="pt-1 sm:pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-3.5">
              <Link
                href="/products"
                className="btn-luxury group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-7 rounded-md bg-[#FBB040] text-[#0B2149] font-bold text-sm hover:bg-[#F59E0B] hover:-translate-y-0.5 active:scale-[0.985] active:bg-[#D97706] shadow-md hover:shadow-lg focus-visible:outline-2 focus-visible:outline-[#FBB040]"
              >
                <span>Explore Full Catalog</span>
                <ArrowUpRightIcon className="w-4 h-4" />
              </Link>

              <Link
                href="/contact"
                className="group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-7 rounded-md border border-[#75ABFF]/40 bg-[#14356B]/50 text-[#F8FAFC] font-semibold text-sm hover:bg-[#14356B] hover:border-[#FBB040]/70 hover:-translate-y-0.5 active:scale-[0.985] transition-all focus-visible:outline-2 focus-visible:outline-[#FBB040]"
              >
                <span>Request Wholesale Quote</span>
              </Link>
            </div>

            {/* Verified Lineup Trust Anchors */}
            <div className="pt-4 sm:pt-6 border-t border-[#1E468A]/90 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4 text-xs text-[#CBD5E1]">
              <div className="group flex items-start gap-2 hover:text-[#F8FAFC] transition-colors">
                <CheckCircleIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                <span>SUM Baking Powder in 15 g Special, 100 g &amp; 500 g packs</span>
              </div>
              <div className="group flex items-start gap-2 hover:text-[#F8FAFC] transition-colors">
                <CheckCircleIcon className="w-4 h-4 text-[#75ABFF] shrink-0 mt-0.5 icon-emblem" />
                <span>Sun-Instant Yeast (10 g) &amp; SUNMIX Improver (500 g)</span>
              </div>
              <div className="group flex items-start gap-2 hover:text-[#F8FAFC] transition-colors">
                <CheckCircleIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                <span>Sum Bicarbonate &amp; SUM Pure Corn Starch (400 g)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Borderless Edge-Peeking Product Carousel */}
          <div ref={visualsRef} className="lg:col-span-6 relative">
            <HeroProductSlider
              products={products}
              customSlides={customSlides}
              sectionMedia={sectionMedia}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
