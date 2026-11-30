import React from 'react';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  light?: boolean;
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  light = false,
  className = '',
}: SectionHeadingProps) {
  const isCenter = align === 'center';

  return (
    <div className={`space-y-3 ${isCenter ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'} ${className}`}>
      {eyebrow && (
        <div className={`flex items-center gap-2 ${isCenter ? 'justify-center' : ''}`}>
          {isCenter && <span className={`h-px w-6 ${light ? 'bg-[#FBB040]' : 'bg-[#F25C2A]'}`} />}
          <span
            className={`text-xs font-bold uppercase tracking-[0.2em] ${
              light ? 'text-[#FBB040]' : 'text-[#D94E1B]'
            }`}
          >
            {eyebrow}
          </span>
          <span className={`h-px w-6 ${light ? 'bg-[#FBB040]' : 'bg-[#F25C2A]'}`} />
        </div>
      )}
      <h2
        className={`font-serif text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15] ${
          light ? 'text-[#F8FAFC]' : 'text-[#0B2149]'
        }`}
      >
        {title}
      </h2>
      {description && (
        <p
          className={`text-base md:text-lg leading-relaxed ${
            light ? 'text-[#CBD5E1]' : 'text-[#475569]'
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

