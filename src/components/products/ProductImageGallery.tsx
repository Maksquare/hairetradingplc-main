'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { CaretLeftIcon, CaretRightIcon, ScalesIcon } from '@/components/icons/AppIcons';
import type { ProductImageDto } from '@/lib/services/products';

interface ProductImageGalleryProps {
  productName: string;
  images: ProductImageDto[];
  fallbackImage: string;
  badgeText?: string;
}

export function ProductImageGallery({
  productName,
  images,
  fallbackImage,
  badgeText,
}: ProductImageGalleryProps) {
  const galleryImages: ProductImageDto[] =
    images.length > 0
      ? images
      : [
          {
            id: 'fallback-primary',
            filePath: fallbackImage,
            publicUrl: fallbackImage,
            altText: `${productName} packaging`,
            isPrimary: true,
            displayOrder: 1,
          },
        ];

  const hasMultiple = galleryImages.length > 1;
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: hasMultiple,
    align: 'center',
    duration: 28,
  });

  useEffect(() => {
    if (!emblaApi) return;

    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);

    return () => {
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi]);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const safeIndex = selectedIndex < galleryImages.length ? selectedIndex : 0;
  const activeImage = galleryImages[safeIndex];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!hasMultiple) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      scrollPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      scrollNext();
    }
  };

  return (
    <div
      className="space-y-4 outline-none"
      role="region"
      aria-roledescription={hasMultiple ? 'carousel' : undefined}
      aria-label={`${productName} packaging gallery`}
      tabIndex={hasMultiple ? 0 : undefined}
      onKeyDown={handleKeyDown}
    >
      {/* Main Interactive Product Frame */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl relative shadow-sm overflow-hidden">
        {badgeText && (
          <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-[#0B2149] text-[#FBB040] pointer-events-none shadow-xs">
            <ScalesIcon className="w-3.5 h-3.5 text-[#FBB040]" />
            <span>{badgeText}</span>
          </div>
        )}

        {hasMultiple && (
          <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
            <span className="text-[11px] font-semibold tabular-nums text-[#475569] bg-[#F8FAFC]/90 border border-[#E2E8F0] px-2 py-0.5 rounded-full">
              {String(safeIndex + 1).padStart(2, '0')} / {String(galleryImages.length).padStart(2, '0')}
            </span>
          </div>
        )}

        {/* Embla Slide Viewport (direct child[0] MUST be the flex track) */}
        <div
          ref={emblaRef}
          className={`overflow-hidden ${hasMultiple ? 'cursor-grab active:cursor-grabbing select-none' : ''}`}
        >
          <div className="flex touch-pan-y">
            {galleryImages.map((img, idx) => (
              <div
                key={img.id || idx}
                className="flex-[0_0_100%] min-w-0 p-5 sm:p-8 flex items-center justify-center min-h-[280px] sm:min-h-[380px] md:min-h-[420px]"
              >
                <div className="relative w-52 h-52 sm:w-72 sm:h-72 md:w-80 md:h-80 drop-shadow-xl">
                  <Image
                    src={img.publicUrl}
                    alt={img.altText || `${productName} packaging`}
                    fill
                    className="object-contain"
                    priority={idx === 0}
                    loading="eager"
                    sizes="(max-width: 640px) 208px, (max-width: 768px) 288px, 320px"
                    draggable={false}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Left/Right Navigation Buttons on Multi-image Galleries */}
        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={scrollPrev}
              className="group absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-white/95 border border-[#CBD5E1] text-[#0B2149] hover:border-[#2563EB] hover:bg-[#EEF4FF] active:scale-95 shadow-xs flex items-center justify-center transition-all cursor-pointer"
              aria-label="Previous packaging image"
            >
              <CaretLeftIcon className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={scrollNext}
              className="group absolute right-2.5 sm:right-3 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-white/95 border border-[#CBD5E1] text-[#0B2149] hover:border-[#2563EB] hover:bg-[#EEF4FF] active:scale-95 shadow-xs flex items-center justify-center transition-all cursor-pointer"
              aria-label="Next packaging image"
            >
              <CaretRightIcon className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Active Image Label Strip */}
        {hasMultiple && activeImage && (
          <div className="px-4 sm:px-5 py-2.5 sm:py-3 bg-[#F8FAFC] border-t border-[#E2E8F0] text-center">
            <span className="text-xs font-semibold text-[#0B2149]">
              {activeImage.altText.replace(' by Haire Trading PLC', '')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
