'use client';

import React, { createContext, useContext } from 'react';
import { DEFAULT_SECTION_MEDIA } from '@/lib/section-media';

interface SiteBrandContextValue {
  logoUrl: string;
  logoAlt: string;
}

const DEFAULT_BRAND: SiteBrandContextValue = {
  logoUrl: DEFAULT_SECTION_MEDIA.company_logo.imageUrl,
  logoAlt: DEFAULT_SECTION_MEDIA.company_logo.alt,
};

const SiteBrandContext = createContext<SiteBrandContextValue>(DEFAULT_BRAND);

export function SiteBrandProvider({
  logoUrl,
  logoAlt,
  children,
}: {
  logoUrl?: string;
  logoAlt?: string;
  children: React.ReactNode;
}) {
  return (
    <SiteBrandContext.Provider
      value={{
        logoUrl: logoUrl || DEFAULT_BRAND.logoUrl,
        logoAlt: logoAlt || DEFAULT_BRAND.logoAlt,
      }}
    >
      {children}
    </SiteBrandContext.Provider>
  );
}

export function useSiteLogo(): SiteBrandContextValue {
  return useContext(SiteBrandContext);
}
