import React from 'react';

type SectionHeadingTone = 'brand' | 'harvest';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
  tone?: SectionHeadingTone;
  className?: string;
}

const HEADING_TONES: Record<
  SectionHeadingTone,
  { bar: string; eyebrow: string; title: string; description: string }
> = {
  brand: {
    bar: 'bg-[#F25C2A]',
    eyebrow: 'text-[#D94E1B]',
    title: 'text-[#0B2149]',
    description: 'text-[#475569]',
  },
  harvest: {
    bar: 'bg-gradient-to-r from-[#15803D] to-[#EAB308]',
    eyebrow: 'text-[#B91C1C]',
    title: 'text-[#0F4C25]',
    description: 'text-[#2E4435]',
  },
};

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  tone = 'brand',
  className = '',
}: SectionHeadingProps) {
  const isCenter = align === 'center';
  const resolved = HEADING_TONES[tone];

  return (
    <div className={`space-y-2.5 sm:space-y-3 ${isCenter ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <div className={`flex items-center gap-2 ${isCenter ? 'justify-center' : ''}`}>
          {isCenter && <span className={`h-px w-6 ${light ? 'bg-[#FBB040]' : resolved.bar}`} />}
          <span
            className={`text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.2em] ${
              light ? 'text-[#FBB040]' : resolved.eyebrow
            }`}
          >
            {eyebrow}
          </span>
          <span className={`h-px w-6 ${light ? 'bg-[#FBB040]' : resolved.bar}`} />
        </div>
      )}
      <h2
        className={`font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.16] sm:leading-[1.15] ${
          light ? 'text-[#F8FAFC]' : resolved.title
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`text-sm sm:text-base md:text-lg leading-relaxed ${
            light ? 'text-[#CBD5E1]' : resolved.description
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

