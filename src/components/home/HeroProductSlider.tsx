'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import type { EmblaCarouselType } from 'embla-carousel';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  PauseIcon,
  PlayIcon,
} from '@/components/icons/AppIcons';
import type { ProductDto } from '@/lib/services/products';
import {
  buildHeroSliderItems,
  HeroSliderSlide,
  SectionMediaMap,
} from '@/lib/section-media';

interface HeroProductSliderProps {
  products: ProductDto[];
  customSlides?: HeroSliderSlide[];
  sectionMedia?: SectionMediaMap;
}

const AUTOPLAY_DELAY_MS = 4500;

export function HeroProductSlider({
  products,
  customSlides = [],
  sectionMedia,
}: HeroProductSliderProps) {
  const slides = useMemo(
    () => buildHeroSliderItems(products, customSlides, sectionMedia),
    [products, customSlides, sectionMedia]
  );

  const [autoplayPlugin] = useState(() =>
    Autoplay({
      delay: AUTOPLAY_DELAY_MS,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

  const [emblaRef, emblaApi] = useEmblaCarousel(
    {
      loop: slides.length > 2,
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
  }, [emblaApi, applySlideTween, autoplayPlugin, slides.length]);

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

  if (slides.length === 0) {
    return null;
  }

  const safeIndex = selectedIndex < slides.length ? selectedIndex : 0;
  const activeSlide = slides[safeIndex];
  const slideCounter = `${String(safeIndex + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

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
        <div className="relative py-2 sm:py-4">
          {/* Unclipped Radial Studio Light Halo behind Active Product */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[460px] sm:h-[460px] rounded-full bg-[radial-gradient(closest-side,rgba(255,255,255,0.20)_0%,rgba(59,118,246,0.16)_42%,rgba(251,176,64,0.06)_68%,transparent_100%)]"
            aria-hidden="true"
          />

          {/* Embla Viewport with Horizontal-Only Edge Fade */}
          <div
            ref={emblaRef}
            className="overflow-hidden cursor-grab active:cursor-grabbing select-none py-8 -my-8"
            style={{
              maskImage:
                'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
              WebkitMaskImage:
                'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
            }}
          >
            <div className="flex touch-pan-y items-center">
              {slides.map((slide, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <div
                    key={slide.key}
                    className="flex-[0_0_78%] sm:flex-[0_0_68%] min-w-0 px-2 py-2 flex items-center justify-center"
                  >
                    <div
                      ref={(el) => {
                        slideContentRefs.current[idx] = el;
                      }}
                      className="relative w-48 h-48 sm:w-72 sm:h-72 lg:w-80 lg:h-80 will-change-transform"
                    >
                      {isActive ? (
                        <Link
                          href={slide.linkUrl}
                          className="block relative w-full h-full group focus-visible:outline-2 focus-visible:outline-[#FBB040] rounded-2xl"
                          aria-label={`Inspect ${slide.title}`}
                          draggable={false}
                        >
                          <Image
                            src={slide.imageUrl}
                            alt={slide.alt}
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
                          aria-label={`Select ${slide.alt}`}
                        >
                          <Image
                            src={slide.imageUrl}
                            alt={slide.alt}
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
        <div className="mt-1 sm:mt-2 pt-4 sm:pt-5 border-t border-[#1E468A]/80 space-y-3 sm:space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 sm:gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: 'easeOut' }}
                className="min-w-0 space-y-1.5"
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FBB040]">
                    {activeSlide.categoryLabel}
                  </span>
                  <span className="text-[#75ABFF]/50">•</span>
                  <span className="inline-block px-2 py-0.5 rounded bg-[#14356B] border border-[#1E468A] text-[#F8FAFC] text-[10px] font-semibold">
                    {activeSlide.badge}
                  </span>
                </div>

                <div className="flex items-baseline gap-3 flex-wrap">
                  <h2 className="font-serif text-xl sm:text-[1.65rem] font-bold text-[#F8FAFC] leading-tight">
                    <Link
                      href={activeSlide.linkUrl}
                      className="hover:text-[#FBB040] transition-colors"
                    >
                      {activeSlide.title}
                    </Link>
                  </h2>
                  <Link
                    href={activeSlide.linkUrl}
                    className="group inline-flex items-center gap-1 text-xs font-semibold text-[#93C5FD] hover:text-[#FBB040] transition-colors shrink-0 py-1"
                  >
                    <span>Specs</span>
                    <ArrowRightIcon className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {activeSlide.subtitle && (
                  <p className="text-xs text-[#CBD5E1]/90 truncate max-w-md">
                    {activeSlide.subtitle}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Navigation Controls (44x44 touch targets on mobile) */}
            <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-1.5 shrink-0 pb-0.5">
              <span className="text-xs font-semibold tabular-nums text-[#CBD5E1] sm:mr-1.5">
                {slideCounter}
              </span>

              <div className="flex items-center gap-2 sm:gap-1.5">
                <button
                  type="button"
                  onClick={toggleAutoplay}
                  className="w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#1E468A] bg-[#14356B]/80 text-[#F8FAFC] hover:border-[#FBB040] hover:text-[#FBB040] active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                  aria-label={isPaused ? 'Resume slideshow' : 'Pause slideshow'}
                  title={isPaused ? 'Play' : 'Pause'}
                >
                  {isPaused ? <PlayIcon className="w-4 h-4 sm:w-3.5 sm:h-3.5" /> : <PauseIcon className="w-4 h-4 sm:w-3.5 sm:h-3.5" />}
                </button>

                <button
                  type="button"
                  onClick={scrollPrev}
                  className="group w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#1E468A] bg-[#14356B]/80 text-[#F8FAFC] hover:border-[#FBB040] hover:text-[#FBB040] active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Previous slide"
                >
                  <CaretLeftIcon className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={scrollNext}
                  className="group w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#1E468A] bg-[#14356B]/80 text-[#F8FAFC] hover:border-[#FBB040] hover:text-[#FBB040] active:scale-95 flex items-center justify-center transition-all cursor-pointer"
                  aria-label="Next slide"
                >
                  <CaretRightIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Interactive Progress Indicators across ALL Slider Images */}
          <div
            className="flex items-center gap-1.5"
            role="tablist"
            aria-label="Hero slider images pagination"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={slide.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Show ${slide.alt}`}
                  title={slide.subtitle || slide.title}
                  onClick={() => scrollTo(idx)}
                  className="group relative flex-1 min-h-[44px] sm:min-h-[28px] py-4 sm:py-2.5 flex items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FBB040] rounded-sm"
                >
                  <span
                    className={`block w-full h-1.5 rounded-full overflow-hidden transition-all ${
                      isActive
                        ? 'bg-[#1E468A]'
                        : 'bg-[#1E468A]/70 group-hover:bg-[#3B76F6] group-hover:h-2'
                    }`}
                  >
                    {isActive &&
                      (isPaused ? (
                        <span className="block h-full w-full bg-[#FBB040]" />
                      ) : (
                        <motion.span
                          key={`${safeIndex}-fill`}
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: AUTOPLAY_DELAY_MS / 1000, ease: 'linear' }}
                          className="block h-full w-full origin-left bg-gradient-to-r from-[#3B76F6] via-[#F25C2A] to-[#FBB040]"
                        />
                      ))}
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
