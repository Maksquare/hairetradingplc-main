'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import type { EmblaCarouselType } from 'embla-carousel';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import type { ProductDto } from '@/lib/services/products';

interface HeroProductSliderProps {
  products: ProductDto[];
}

const AUTOPLAY_DELAY_MS = 4500;

function formatPackBadge(product: ProductDto): string {
  if (!product.packagingOptions || product.packagingOptions.length === 0) {
    return 'Haire Trading PLC';
  }
  if (product.packagingOptions.length > 1) {
    const parseGrams = (val: string) => {
      const m = val.match(/\d+/);
      return m ? Number(m[0]) : 9999;
    };
    return [...product.packagingOptions]
      .sort((a, b) => parseGrams(a.size) - parseGrams(b.size))
      .map((o) => o.size)
      .join(' • ');
  }
  const single = product.packagingOptions[0];
  if (single.size.toLowerCase().includes('confirm')) {
    return single.formatName;
  }
  return single.size;
}

export function HeroProductSlider({ products }: HeroProductSliderProps) {
  const [autoplayPlugin] = useState(() =>
    Autoplay({
      delay: AUTOPLAY_DELAY_MS,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: products.length > 2,
      align: 'center',
      duration: 32,
      skipSnaps: false,
    },
    [autoplayPlugin]
  );

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const slideContentRefs = useRef<(HTMLDivElement | null)[]>([]);

  const applySlideTween = useCallback((api: EmblaCarouselType) => {
    const engine = api.internalEngine();
    const scrollProgress = api.scrollProgress();
    const snapList = api.scrollSnapList();
    const stepFactor = Math.max(snapList.length * 0.85, 2.2);

    snapList.forEach((scrollSnap, snapIndex) => {
      let diffToTarget = scrollSnap - scrollProgress;
      const slidesInSnap = engine.slideRegistry[snapIndex];

      slidesInSnap.forEach((slideIndex) => {
        if (engine.options.loop) {
          engine.slideLooper.loopPoints.forEach((loopItem) => {
            const target = loopItem.target();
            if (slideIndex === loopItem.index && target !== 0) {
              const sign = Math.sign(target);
              if (sign === -1) diffToTarget = scrollSnap - (1 + scrollProgress);
              if (sign === 1) diffToTarget = scrollSnap + (1 - scrollProgress);
            }
          });
        }

        const absDiff = Math.min(Math.abs(diffToTarget) * stepFactor, 1);
        const scale = Math.max(0.76, 1 - absDiff * 0.24);
        const opacity = Math.max(0.32, 1 - absDiff * 0.68);
        const translateY = absDiff * 12;

        const node = slideContentRefs.current[slideIndex];
        if (node) {
          node.style.transform = `scale(${scale.toFixed(3)}) translateY(${translateY.toFixed(1)}px)`;
          node.style.opacity = opacity.toFixed(3);
        }
      });
    });
  }, []);

  useEffect(() => {
    if (!emblaApi) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      autoplayPlugin.stop();
    }

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    const onTimerSet = () => setIsPaused(false);
    const onTimerStopped = () => setIsPaused(true);

    const onReInit = () => {
      onSelect();
      applySlideTween(emblaApi);
    };

    const onScroll = () => applySlideTween(emblaApi);

    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onReInit);
    emblaApi.on('scroll', onScroll);
    emblaApi.on('autoplay:timerset', onTimerSet);
    emblaApi.on('autoplay:timerstopped', onTimerStopped);
    emblaApi.on('autoplay:play', onTimerSet);
    emblaApi.on('autoplay:stop', onTimerStopped);

    applySlideTween(emblaApi);

    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onReInit);
      emblaApi.off('scroll', onScroll);
      emblaApi.off('autoplay:timerset', onTimerSet);
      emblaApi.off('autoplay:timerstopped', onTimerStopped);
      emblaApi.off('autoplay:play', onTimerSet);
      emblaApi.off('autoplay:stop', onTimerStopped);
    };
  }, [emblaApi, applySlideTween, autoplayPlugin]);

  const resetIfPlaying = useCallback(() => {
    if (autoplayPlugin.isPlaying()) {
      autoplayPlugin.reset();
    }
  }, [autoplayPlugin]);

  const scrollPrev = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollPrev();
    resetIfPlaying();
  }, [emblaApi, resetIfPlaying]);

  const scrollNext = useCallback(() => {
    if (!emblaApi) return;
    emblaApi.scrollNext();
    resetIfPlaying();
  }, [emblaApi, resetIfPlaying]);

  const scrollTo = useCallback(
    (index: number) => {
      if (!emblaApi) return;
      emblaApi.scrollTo(index);
      resetIfPlaying();
    },
    [emblaApi, resetIfPlaying]
  );

  const toggleAutoplay = useCallback(() => {
    if (autoplayPlugin.isPlaying()) {
      autoplayPlugin.stop();
    } else {
      autoplayPlugin.play();
    }
  }, [autoplayPlugin]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollNext();
    }
  };

  if (!products || products.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex < products.length ? selectedIndex : 0;
  const activeProduct = products[safeIndex];
  const slideCounter = `${String(safeIndex + 1).padStart(2, '0')} / ${String(products.length).padStart(2, '0')}`;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="relative flex flex-col justify-between outline-none"
        role="region"
        aria-roledescription="carousel"
        aria-label="Haire Trading PLC Flagship Product Showcase"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {/* Borderless Luminous Stage */}
        <div
          className="relative py-4"
          style={{
            maskImage: 'linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 11%, black 89%, transparent 100%)',
          }}
        >
          {/* Centered Soft Studio Light Halo behind Active Product (outside emblaRef!) */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 sm:w-88 sm:h-88 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.22)_0%,rgba(59,118,246,0.18)_44%,rgba(251,176,64,0.08)_65%,transparent_76%)] blur-xl"
            aria-hidden="true"
          />

          {/* Embla Viewport: direct child[0] MUST be the flex track */}
          <div
            ref={emblaRef}
            className="overflow-hidden cursor-grab active:cursor-grabbing select-none"
          >
            <div className="flex touch-pan-y items-center">
              {products.map((product, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <div
                    key={product.id}
                    className="flex-[0_0_72%] sm:flex-[0_0_68%] min-w-0 px-2 flex items-center justify-center"
                  >
                    <div
                      ref={(el) => {
                        slideContentRefs.current[idx] = el;
                      }}
                      className="relative w-60 h-60 sm:w-72 sm:h-72 lg:w-80 lg:h-80 will-change-transform"
                    >
                      {isActive ? (
                        <Link
                          href={`/products/${product.slug}`}
                          className="block relative w-full h-full group focus-visible:outline-2 focus-visible:outline-[#FBB040] rounded-2xl"
                          aria-label={`Inspect ${product.name}`}
                          draggable={false}
                        >
                          <Image
                            src={product.primaryImage}
                            alt={product.images[0]?.altText || `${product.name} packaging`}
                            fill
                            priority={idx === 0}
                            loading="eager"
                            sizes="(max-width: 640px) 240px, (max-width: 1024px) 288px, 320px"
                            className="object-contain drop-shadow-[0_22px_28px_rgba(3,10,28,0.6)] transition-transform duration-500 group-hover:scale-[1.03]"
                            draggable={false}
                          />
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => scrollTo(idx)}
                          className="block relative w-full h-full cursor-pointer rounded-2xl focus-visible:outline-2 focus-visible:outline-[#FBB040]"
                          aria-label={`Select ${product.name}`}
                        >
                          <Image
                            src={product.primaryImage}
                            alt={product.name}
                            fill
                            loading="eager"
                            sizes="(max-width: 640px) 240px, (max-width: 1024px) 288px, 320px"
                            className="object-contain drop-shadow-[0_14px_20px_rgba(3,10,28,0.45)]"
                            draggable={false}
                          />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Integrated Caption & Interactive Track */}
        <div className="mt-2 pt-5 border-t border-[#1E468A]/80 space-y-4">
          <div className="flex items-end justify-between gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="min-w-0 space-y-1.5"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FBB040]">
                    {activeProduct.categoryName}
                  </span>
                  <span className="text-[#75ABFF]/50">•</span>
                  <span className="inline-block px-2 py-0.5 rounded bg-[#14356B] border border-[#1E468A] text-[#F8FAFC] text-[10px] font-semibold">
                    {formatPackBadge(activeProduct)}
                  </span>
                </div>

                <div className="flex items-baseline gap-3 flex-wrap">
                  <h2 className="font-serif text-2xl sm:text-[1.65rem] font-bold text-[#F8FAFC] leading-tight">
                    <Link
                      href={`/products/${activeProduct.slug}`}
                      className="hover:text-[#FBB040] transition-colors"
                    >
                      {activeProduct.name}
                    </Link>
                  </h2>
                  <Link
                    href={`/products/${activeProduct.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#93C5FD] hover:text-[#FBB040] transition-colors shrink-0"
                  >
                    <span>Specs</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Controls */}
            <div className="flex items-center gap-1.5 shrink-0 pb-0.5">
              <span className="text-xs font-semibold tabular-nums text-[#CBD5E1] mr-1.5">
                {slideCounter}
              </span>

              <button
                type="button"
                onClick={toggleAutoplay}
                className="w-8 h-8 rounded-full border border-[#1E468A] bg-[#14356B]/80 text-[#F8FAFC] hover:border-[#FBB040] hover:text-[#FBB040] flex items-center justify-center transition-colors cursor-pointer"
                aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                title={isPaused ? 'Play' : 'Pause'}
              >
                {isPaused ? <Play className="w-3.5 h-3.5 fill-current" /> : <Pause className="w-3.5 h-3.5" />}
              </button>

              <button
                type="button"
                onClick={scrollPrev}
                className="w-8 h-8 rounded-full border border-[#1E468A] bg-[#14356B]/80 text-[#F8FAFC] hover:border-[#FBB040] hover:text-[#FBB040] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Previous product"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={scrollNext}
                className="w-8 h-8 rounded-full border border-[#1E468A] bg-[#14356B]/80 text-[#F8FAFC] hover:border-[#FBB040] hover:text-[#FBB040] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Next product"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Interactive Progress Indicators across All Products */}
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Featured products pagination"
          >
            {products.map((product, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={product.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${product.name}`}
                  title={product.name}
                  onClick={() => scrollTo(idx)}
                  className="group relative flex-1 min-h-[28px] py-2.5 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBB040] rounded-sm"
                >
                  <span
                    className={`block w-full h-1.5 rounded-full overflow-hidden transition-all ${
                      isActive
                        ? 'bg-[#1E468A]'
                        : 'bg-[#1E468A]/70 group-hover:bg-[#3B76F6] group-hover:h-2'
                    }`}
                  >
                    {isActive && (
                      isPaused ? (
                        <span className="block h-full w-full bg-[#FBB040]" />
                      ) : (
                        <motion.span
                          key={`${safeIndex}-fill`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: AUTOPLAY_DELAY_MS / 1000, ease: 'linear' }}
                          className="block h-full w-full origin-left bg-gradient-to-r from-[#3B76F6] via-[#F25C2A] to-[#FBB040]"
                        />
                      )
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}
