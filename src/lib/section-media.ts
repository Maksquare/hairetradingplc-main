import { sortPackagingOptionsByWeight } from '@/lib/formatters';

export type SectionImageKey =
  | 'packaging_spotlight_1'
  | 'packaging_spotlight_2'
  | 'packaging_spotlight_3'
  | 'company_logo'
  | 'hero_banner_image'
  | 'overview_image'
  | 'cta_banner_image'
  | 'about_hero_image'
  | 'catalog_banner_image';

export interface SectionMediaSlot {
  imageUrl: string;
  alt: string;
  badge?: string;
  title?: string;
  description?: string;
}

export interface HeroSliderSlide {
  id: string;
  imageUrl: string;
  alt: string;
  title: string;
  badge: string;
  linkUrl: string;
}

export type SectionMediaMap = Record<SectionImageKey, SectionMediaSlot>;

export type SectionMediaGroup =
  | 'Home Packaging Spotlight'
  | 'Brand Identity'
  | 'Home Page Sections'
  | 'Inner Page Banners';

export interface SectionMediaDefinition {
  key: SectionImageKey;
  group: SectionMediaGroup;
  label: string;
  subtitle: string;
  uploadCategory: 'products' | 'company' | 'categories';
  defaultImageUrl: string;
  supportsCopy: boolean;
  aspectHint: string;
}

export const SECTION_MEDIA_DEFINITIONS: SectionMediaDefinition[] = [
  {
    key: 'packaging_spotlight_1',
    group: 'Home Packaging Spotlight',
    label: 'Spotlight Card 1 (Left — Sachet)',
    subtitle: 'Homepage Section 3 ("Sized for Every Scale") — first packaging format card.',
    uploadCategory: 'products',
    defaultImageUrl: '/assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png',
    supportsCopy: true,
    aspectHint: 'Square / Vertical Pack (e.g. 500×500 PNG/WebP)',
  },
  {
    key: 'packaging_spotlight_2',
    group: 'Home Packaging Spotlight',
    label: 'Spotlight Card 2 (Middle — Retail Box)',
    subtitle: 'Homepage Section 3 ("Sized for Every Scale") — middle packaging format card.',
    uploadCategory: 'products',
    defaultImageUrl: '/assets/uploads/products/sum-mandazy-baking-powder-100g-box.png',
    supportsCopy: true,
    aspectHint: 'Square / Vertical Pack (e.g. 500×500 PNG/WebP)',
  },
  {
    key: 'packaging_spotlight_3',
    group: 'Home Packaging Spotlight',
    label: 'Spotlight Card 3 (Right — Bakery Box)',
    subtitle: 'Homepage Section 3 ("Sized for Every Scale") — third packaging format card.',
    uploadCategory: 'products',
    defaultImageUrl: '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png',
    supportsCopy: true,
    aspectHint: 'Square / Vertical Pack (e.g. 500×500 PNG/WebP)',
  },
  {
    key: 'company_logo',
    group: 'Brand Identity',
    label: 'Company Logo (Navbar, Footer & Admin)',
    subtitle: 'Header, footer, portfolio dispatch card, and admin portal logo.',
    uploadCategory: 'company',
    defaultImageUrl: '/logo/hmain@4x.png',
    supportsCopy: false,
    aspectHint: 'Transparent PNG or SVG (wide ratio ~1.4:1)',
  },
  {
    key: 'hero_banner_image',
    group: 'Home Page Sections',
    label: 'Home Hero Atmospheric Backdrop (Optional)',
    subtitle: 'Subtle full-width background photo behind the top Hero section gradient on "/".',
    uploadCategory: 'company',
    defaultImageUrl: '',
    supportsCopy: false,
    aspectHint: 'Wide landscape 16:9 image',
  },
  {
    key: 'overview_image',
    group: 'Home Page Sections',
    label: 'Home Company Overview Visual (Optional)',
    subtitle: 'Homepage Section 4 ("Made & Packed in Addis Ababa") editorial photo card.',
    uploadCategory: 'company',
    defaultImageUrl: '',
    supportsCopy: false,
    aspectHint: 'Landscape 16:10 or 4:3 facility / lineup image',
  },
  {
    key: 'cta_banner_image',
    group: 'Home Page Sections',
    label: 'Home Wholesale CTA Banner Visual (Optional)',
    subtitle: 'Homepage Section 5 ("Partner with Haire Trading PLC") right-hand visual panel.',
    uploadCategory: 'company',
    defaultImageUrl: '',
    supportsCopy: false,
    aspectHint: 'Landscape 4:3 wholesale / warehouse visual',
  },
  {
    key: 'about_hero_image',
    group: 'Inner Page Banners',
    label: 'About Page Hero Visual (Optional)',
    subtitle: 'Displayed cleanly beside the headline on "/about".',
    uploadCategory: 'company',
    defaultImageUrl: '',
    supportsCopy: false,
    aspectHint: 'Landscape 16:10 facility or packaging visual',
  },
  {
    key: 'catalog_banner_image',
    group: 'Inner Page Banners',
    label: 'Products Catalog Header Visual (Optional)',
    subtitle: 'Displayed beside the heading banner on "/products".',
    uploadCategory: 'categories',
    defaultImageUrl: '',
    supportsCopy: false,
    aspectHint: 'Landscape 16:10 ingredient showcase image',
  },
];

export const BRAND_LOGO_ASSETS = {
  main: '/logo/hmain@4x.png',
  white: '/logo/hwhite@4x.png',
  black: '/logo/hback@4x.png',
  iconMain: '/logo/himain@4x.png',
  iconWhite: '/logo/hiwhite@4x.png',
  iconBlack: '/logo/hiblack@4x.png',
} as const;

export function isBuiltInDefaultLogo(url?: string | null): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  return (
    !trimmed ||
    trimmed === '/assets/uploads/company/haire-logo.png' ||
    trimmed.startsWith('/logo/')
  );
}

export function resolveBrandLogoVariant(
  storedUrl: string | null | undefined,
  variant: 'main' | 'white' | 'black' = 'main'
): string {
  if (isBuiltInDefaultLogo(storedUrl)) {
    return BRAND_LOGO_ASSETS[variant];
  }
  return storedUrl!.trim();
}

export const DEFAULT_SECTION_MEDIA: SectionMediaMap = {
  packaging_spotlight_1: {
    imageUrl: '/assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png',
    alt: 'SUM Mandazy Baking Powder 15g Sachet',
    badge: 'Single-Use Sachet',
    title: '15 g Pack',
    description: 'Portioned for 500 g of flour across retail & daily home baking.',
  },
  packaging_spotlight_2: {
    imageUrl: '/assets/uploads/products/sum-mandazy-baking-powder-100g-box.png',
    alt: 'SUM Mandazy Baking Powder 100g Box',
    badge: 'Retail Carton Box',
    title: '100 g Box',
    description: 'Compact 100 grammes carton for pastries, cakes, and mandazis.',
  },
  packaging_spotlight_3: {
    imageUrl: '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png',
    alt: 'SUM Mandazy Baking Powder 500g Box',
    badge: 'Bakery Value Size',
    title: '500 g Box',
    description: '500 grammes box built for commercial kitchens, pastry shops & bulk buyers.',
  },
  company_logo: {
    imageUrl: '/logo/hmain@4x.png',
    alt: 'Haire Trading PLC Logo',
  },
  hero_banner_image: {
    imageUrl: '',
    alt: 'Haire Trading PLC Hero Showcase',
  },
  overview_image: {
    imageUrl: '',
    alt: 'Haire Trading PLC Production & Packaging Overview',
  },
  cta_banner_image: {
    imageUrl: '',
    alt: 'Haire Trading PLC Commercial Wholesale Supply',
  },
  about_hero_image: {
    imageUrl: '',
    alt: 'Haire Trading PLC Facility & Operations',
  },
  catalog_banner_image: {
    imageUrl: '',
    alt: 'Haire Trading PLC Food Ingredients Range',
  },
};

const VALID_KEYS = new Set<SectionImageKey>(SECTION_MEDIA_DEFINITIONS.map((d) => d.key));

export function isValidSectionImageKey(key: string): key is SectionImageKey {
  return VALID_KEYS.has(key as SectionImageKey);
}

export function getSectionMediaDefinition(key: SectionImageKey): SectionMediaDefinition {
  const found = SECTION_MEDIA_DEFINITIONS.find((d) => d.key === key);
  return found || SECTION_MEDIA_DEFINITIONS[0];
}

export function normalizeSectionUrl(storedUrl: string | null | undefined, fallback: string): string {
  if (!storedUrl || typeof storedUrl !== 'string') return fallback;
  const trimmed = storedUrl.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  const normalized = trimmed.replace(/^assets\/uploads\//, '');
  return `/assets/uploads/${normalized}`;
}

export function mergeSectionMedia(raw: unknown): SectionMediaMap {
  const obj = raw && typeof raw === 'object' && !Array.isArray(raw)
    ? (raw as Record<string, Partial<SectionMediaSlot> | undefined>)
    : {};

  const result = {} as SectionMediaMap;

  for (const def of SECTION_MEDIA_DEFINITIONS) {
    const base = DEFAULT_SECTION_MEDIA[def.key];
    const incoming = obj[def.key];

    if (!incoming || typeof incoming !== 'object') {
      result[def.key] = { ...base };
      continue;
    }

    const resolvedUrl =
      incoming.imageUrl !== undefined
        ? normalizeSectionUrl(incoming.imageUrl, base.imageUrl)
        : base.imageUrl;

    result[def.key] = {
      imageUrl: resolvedUrl,
      alt: typeof incoming.alt === 'string' && incoming.alt.trim() ? incoming.alt.trim() : base.alt,
      ...(def.supportsCopy
        ? {
            badge:
              typeof incoming.badge === 'string' && incoming.badge.trim()
                ? incoming.badge.trim()
                : base.badge,
            title:
              typeof incoming.title === 'string' && incoming.title.trim()
                ? incoming.title.trim()
                : base.title,
            description:
              typeof incoming.description === 'string' && incoming.description.trim()
                ? incoming.description.trim()
                : base.description,
          }
        : {}),
    };
  }

  return result;
}

export function extractHeroSliderSlides(raw: unknown): HeroSliderSlide[] {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return [];
  }
  const list = (raw as Record<string, unknown>).hero_slider_slides;
  if (!Array.isArray(list)) {
    return [];
  }
  return list
    .filter(
      (item): item is Record<string, unknown> =>
        Boolean(item && typeof item === 'object' && typeof (item as Record<string, unknown>).imageUrl === 'string')
    )
    .map((item, idx) => ({
      id: typeof item.id === 'string' && item.id ? item.id : `hero-slide-${idx + 1}`,
      imageUrl: normalizeSectionUrl(String(item.imageUrl), ''),
      alt:
        typeof item.alt === 'string' && item.alt.trim()
          ? item.alt.trim()
          : 'Haire Trading PLC Product Showcase',
      title:
        typeof item.title === 'string' && item.title.trim()
          ? item.title.trim()
          : 'Featured Packaging',
      badge:
        typeof item.badge === 'string' && item.badge.trim()
          ? item.badge.trim()
          : 'Featured Highlight',
      linkUrl:
        typeof item.linkUrl === 'string' && item.linkUrl.trim()
          ? item.linkUrl.trim()
          : '/products',
    }))
    .filter((slide) => Boolean(slide.imageUrl));
}

export interface HeroCarouselSlide {
  key: string;
  title: string;
  subtitle?: string;
  badge: string;
  categoryLabel: string;
  linkUrl: string;
  imageUrl: string;
  alt: string;
  source: 'custom' | 'product' | 'spotlight';
}

export interface SliderSourceProduct {
  id: string;
  name: string;
  slug: string;
  categoryName: string;
  packagingOptions: Array<{ formatName: string; size: string }>;
  images: Array<{ id: string; publicUrl: string; altText: string }>;
  primaryImage: string;
}

export const SPOTLIGHT_CARD_TARGETS = [
  '/products/baking-powder-15g',
  '/products/baking-powder-100g',
  '/products/baking-powder-500g',
] as const;

function formatSliderPackBadge(product: SliderSourceProduct): string {
  if (!product.packagingOptions || product.packagingOptions.length === 0) {
    return 'Haire Trading PLC';
  }
  if (product.packagingOptions.length > 1) {
    return sortPackagingOptionsByWeight(product.packagingOptions)
      .map((o) => o.size)
      .join(' • ');
  }
  const single = product.packagingOptions[0];
  return single.size.toLowerCase().includes('confirm') ? single.formatName : single.size;
}

const UPLOAD_TIMESTAMP_HASH_REGEX = /-\d{8,14}(?:-[a-f0-9]{6,24})?$/i;

function normalizeAssetPath(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return new URL(trimmed).pathname.toLowerCase();
    }
  } catch {
    // Keep normalized string fallback below
  }
  return trimmed
    .split(/[?#]/)[0]
    .toLowerCase()
    .replace(/^assets\/uploads\//, '/assets/uploads/');
}

function getCanonicalAssetStem(rawUrl: string): string {
  const pathname = normalizeAssetPath(rawUrl);
  const fileName = pathname.split('/').pop() || '';
  const withoutExt = fileName.replace(/\.[a-z0-9]+$/i, '');
  return withoutExt.replace(UPLOAD_TIMESTAMP_HASH_REGEX, '').trim();
}

function extractPackWeightToken(text: string): string | null {
  const m = text.toLowerCase().match(/\b(15|100|500|400|10)\s*g\b/);
  return m ? `${m[1]}g` : null;
}

/**
 * Combines custom admin Hero Slider slides, every unique image of every published
 * product, and distinct spotlight packaging visuals without duplicate images.
 */
export function buildHeroSliderItems(
  products: SliderSourceProduct[],
  customSlides: HeroSliderSlide[] = [],
  sectionMedia?: SectionMediaMap
): HeroCarouselSlide[] {
  const slides: HeroCarouselSlide[] = [];
  const seenUrls = new Set<string>();
  const seenPaths = new Set<string>();
  const seenStems = new Set<string>();
  const seenLinkPackKeys = new Set<string>();

  const registerSlideMetadata = (item: HeroCarouselSlide) => {
    const tokenSource = `${item.alt} ${item.subtitle || ''} ${item.title}`;
    const packToken = extractPackWeightToken(tokenSource);
    if (packToken && item.linkUrl) {
      seenLinkPackKeys.add(`${item.linkUrl}::${packToken}`);
    }
  };

  const pushUnique = (item: HeroCarouselSlide, options?: { checkLinkPack?: boolean }) => {
    const url = item.imageUrl.trim();
    if (!url || seenUrls.has(url)) return;

    const normalizedPath = normalizeAssetPath(url);
    const stem = getCanonicalAssetStem(url);

    if (normalizedPath && seenPaths.has(normalizedPath)) return;
    if (stem && seenStems.has(stem)) return;

    if (options?.checkLinkPack) {
      const tokenSource = `${item.alt} ${item.subtitle || ''} ${item.title}`;
      const packToken = extractPackWeightToken(tokenSource);
      if (packToken && seenLinkPackKeys.has(`${item.linkUrl}::${packToken}`)) {
        return;
      }
    }

    seenUrls.add(url);
    if (normalizedPath) seenPaths.add(normalizedPath);
    if (stem) seenStems.add(stem);
    registerSlideMetadata(item);

    slides.push({ ...item, imageUrl: url });
  };

  // 1. Admin custom slider uploads appear first
  for (const s of customSlides) {
    pushUnique({
      key: `custom-${s.id}`,
      title: s.title,
      badge: s.badge,
      categoryLabel: 'Featured Spotlight',
      linkUrl: s.linkUrl || '/products',
      imageUrl: s.imageUrl,
      alt: s.alt || s.title,
      source: 'custom',
    });
  }

  // 2. Include every unique uploaded image across every published product
  for (const product of products) {
    const packBadge = formatSliderPackBadge(product);
    const productImages =
      product.images && product.images.length > 0
        ? product.images
        : [{ id: 'primary', publicUrl: product.primaryImage, altText: `${product.name} packaging` }];

    for (let idx = 0; idx < productImages.length; idx++) {
      const img = productImages[idx];
      pushUnique({
        key: `prod-${product.id}-${img.id || idx}`,
        title: product.name,
        subtitle:
          productImages.length > 1 && img.altText && img.altText !== product.name
            ? img.altText
            : undefined,
        badge: packBadge,
        categoryLabel: product.categoryName,
        linkUrl: `/products/${product.slug}`,
        imageUrl: img.publicUrl,
        alt: img.altText || `${product.name} packaging`,
        source: 'product',
      });
    }
  }

  // 3. Only append spotlight visuals when they introduce a genuinely distinct photo/pack
  if (sectionMedia) {
    const spotlightTargets: Array<{ key: SectionImageKey; linkUrl: string }> = [
      { key: 'packaging_spotlight_1', linkUrl: SPOTLIGHT_CARD_TARGETS[0] },
      { key: 'packaging_spotlight_2', linkUrl: SPOTLIGHT_CARD_TARGETS[1] },
      { key: 'packaging_spotlight_3', linkUrl: SPOTLIGHT_CARD_TARGETS[2] },
    ];
    for (const { key: k, linkUrl } of spotlightTargets) {
      const slot = sectionMedia[k];
      if (!slot?.imageUrl) continue;
      pushUnique(
        {
          key: `spot-${k}`,
          title: slot.title || 'SUM Mandazy Packaging',
          subtitle: slot.description,
          badge: slot.badge || 'Packaging Spotlight',
          categoryLabel: 'Packaging Range',
          linkUrl,
          imageUrl: slot.imageUrl,
          alt: slot.alt || slot.title || 'Packaging Spotlight',
          source: 'spotlight',
        },
        { checkLinkPack: true }
      );
    }
  }

  return slides;
}


