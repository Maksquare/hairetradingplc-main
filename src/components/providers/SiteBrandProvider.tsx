'use client';

import React, { createContext, useContext } from 'react';
import {
  BRAND_LOGO_ASSETS,
  DEFAULT_SECTION_MEDIA,
  resolveBrandLogoVariant,
} from '@/lib/section-media';

interface SiteBrandContextValue {
  logoUrl: string;
  whiteLogoUrl: string;
  blackLogoUrl: string;
  iconMainUrl: string;
  iconWhiteUrl: string;
  iconBlackUrl: string;
  logoAlt: string;
}

const DEFAULT_BRAND: SiteBrandContextValue = {
  logoUrl: DEFAULT_SECTION_MEDIA.company_logo.imageUrl,
  whiteLogoUrl: BRAND_LOGO_ASSETS.white,
  blackLogoUrl: BRAND_LOGO_ASSETS.black,
  iconMainUrl: BRAND_LOGO_ASSETS.iconMain,
  iconWhiteUrl: BRAND_LOGO_ASSETS.iconWhite,
  iconBlackUrl: BRAND_LOGO_ASSETS.iconBlack,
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
        logoUrl: resolveBrandLogoVariant(logoUrl, 'main'),
        whiteLogoUrl: resolveBrandLogoVariant(logoUrl, 'white'),
        blackLogoUrl: resolveBrandLogoVariant(logoUrl, 'black'),
        iconMainUrl: BRAND_LOGO_ASSETS.iconMain,
        iconWhiteUrl: BRAND_LOGO_ASSETS.iconWhite,
        iconBlackUrl: BRAND_LOGO_ASSETS.iconBlack,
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
