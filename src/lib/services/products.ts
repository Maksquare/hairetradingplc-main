import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';
import { resolveAssetUrl } from '@/lib/cpanel-storage';

export interface PackagingOptionDto {
  id: string;
  formatName: string;
  size: string;
  dimensions?: string | null;
  netWeight?: string | null;
  unitsPerCarton?: string | null;
  description?: string | null;
  isAvailable: boolean;
  displayOrder: number;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  displayOrder: number;
}

export interface ProductImageDto {
  id: string;
  filePath: string;
  publicUrl: string;
  altText: string;
  isPrimary: boolean;
  displayOrder: number;
}

export interface ProductDto {
  id: string;
  categoryId?: string;
  name: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  categoryName: string;
  categorySlug: string;
  isPublished: boolean;
  isFeatured: boolean;
  displayOrder: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  features: string[];
  specifications: Record<string, string>;
  storageInstructions?: string | null;
  packagingFormatsSummary?: string | null;
  downloadSheetUrl?: string | null;
  downloadSheetTitle?: string | null;
  packagingOptions: PackagingOptionDto[];
  images: ProductImageDto[];
  primaryImage: string;
}

export const DEFAULT_CATEGORIES: CategoryDto[] = [
  {
    id: 'c1111111-1111-1111-1111-111111111111',
    name: 'Leavening & Raising Agents',
    slug: 'leavening-agents',
    description: 'Baking powder, baking soda, and instant dry yeast for bakeries and retail markets.',
    displayOrder: 1,
  },
  {
    id: 'c3333333-3333-3333-3333-333333333333',
    name: 'Bread Improvers & Conditioners',
    slug: 'bread-improvers',
    description: 'All-purpose bread improvers formulated for Ethiopian local bread recipes.',
    displayOrder: 2,
  },
  {
    id: 'c2222222-2222-2222-2222-222222222222',
    name: 'Starches & Binders',
    slug: 'starches-thickeners',
    description: '100% pure edible corn starch for culinary thickening and commercial preparation.',
    displayOrder: 3,
  },
];

const DEFAULT_CATEGORY_ID_BY_SLUG: Record<string, string> = Object.fromEntries(
  DEFAULT_CATEGORIES.map((c) => [c.slug, c.id])
);

// Verified Haire Trading PLC product catalog extracted from actual product packaging
export const DEFAULT_PRODUCTS: ProductDto[] = [
  {
    id: 'a1111111-1111-1111-1111-111111111111',
    name: 'SUM Mandazy Baking Powder (15 g Sachet)',
    slug: 'baking-powder-15g',
    shortDescription:
      'Signature Special Edition 15 g sachet portioned for 500 g of flour — pure baking powder made in Ethiopia for cakes, pastries, biscuits, and mandazis.',
    fullDescription:
      'SUM Mandazy Baking Powder (15 g Special Sachet) by Haire Trading PLC is formulated with Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda to deliver dependable leavening in an exact single-use 500 g flour portion.\n\nCrafted as our signature Special Product sachet for Ethiopian retail counters and home kitchens, each protective-sealed packet is free from alcohol, animal meat, and animal derivatives.',
    categoryName: 'Leavening & Raising Agents',
    categorySlug: 'leavening-agents',
    isPublished: true,
    isFeatured: true,
    displayOrder: 1,
    seoTitle: 'SUM Mandazy Baking Powder (15 g Special Sachet) | Haire Trading PLC',
    seoDescription:
      'Signature 15 g Special Edition sachet of SUM Mandazy Baking Powder portioned for 500 g of flour. Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC.',
    packagingFormatsSummary: 'Special Edition 15 g moisture-sealed sachet (1 pack per 500 g flour).',
    features: [
      'Signature Special Product — 15 g single-batch sachet (for 500 g flour)',
      'Formulated for cakes, pastries, puddings, biscuits, and mandazis',
      'Ingredients: Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Free from alcohol, animal meat, and animal derivatives',
      'Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC',
    ],
    specifications: {
      'Brand': 'Haire / SUM Mandazy',
      'Edition': 'Special Product — 15 g Sachet',
      'Ingredients': 'Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Confirmed Size': '15 g Sachet',
      'Recommended Dosage': '1 sachet (15 g) per 500 g flour',
      'Barcode': '6 44197 79134 3',
      'Origin': 'Made in Ethiopia — Haire Trading PLC',
    },
    storageInstructions: 'Store in a cool, dry place away from strong odors and humidity.',
    downloadSheetTitle: null,
    downloadSheetUrl: null,
    packagingOptions: [
      {
        id: 'pk-bp-15',
        formatName: '15 g Sachet',
        size: '15 g',
        netWeight: '15 g net',
        description: 'Our signature special product sachet, moisture-sealed and proportioned for 500 g of flour.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
    images: [
      {
        id: 'img-bp-15',
        filePath: 'assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png',
        publicUrl: '/assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png',
        altText: 'SUM Mandazy Baking Powder 15g Sachet for 500g Flour',
        isPrimary: true,
        displayOrder: 1,
      },
    ],
    primaryImage: '/assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png',
  },
  {
    id: 'a1111112-1111-1111-1111-111111111112',
    name: 'SUM Mandazy Baking Powder (100 g Box)',
    slug: 'baking-powder-100g',
    shortDescription:
      'Compact 100 g retail box of SUM Mandazy Baking Powder crafted in Ethiopia for regular household baking of cakes, pastries, biscuits, and mandazis.',
    fullDescription:
      'SUM Mandazy Baking Powder (100 g Box) by Haire Trading PLC brings balanced raising performance using Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda in a handy pantry carton.\n\nDesigned for frequent home bakers, cafes, and regional grocery shelves across Ethiopia, the formulation contains no alcohol, animal meat, or animal derivatives.',
    categoryName: 'Leavening & Raising Agents',
    categorySlug: 'leavening-agents',
    isPublished: true,
    isFeatured: true,
    displayOrder: 2,
    seoTitle: 'SUM Mandazy Baking Powder (100 g Box) | Haire Trading PLC',
    seoDescription:
      'Compact 100 g retail carton of SUM Mandazy Baking Powder manufactured in Addis Ababa, Ethiopia by Haire Trading PLC.',
    packagingFormatsSummary: 'Confirmed 100 g retail carton box (Net Weight 100 grammes).',
    features: [
      'Compact 100 g retail carton ideal for pantry storage & grocery distribution',
      'Consistent lift across cakes, pastries, puddings, biscuits, and mandazis',
      'Ingredients: Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Free from alcohol, animal meat, and animal derivatives',
      'Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC',
    ],
    specifications: {
      'Brand': 'Haire / SUM Mandazy',
      'Pack Format': 'Retail Carton Box',
      'Ingredients': 'Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Confirmed Size': '100 g Box (Net Weight 100 grammes)',
      'Barcode': '6 44197 79134 3',
      'Origin': 'Made in Ethiopia — Haire Trading PLC',
    },
    storageInstructions: 'Store tightly closed in a cool, dry place away from strong odors and humidity.',
    downloadSheetTitle: null,
    downloadSheetUrl: null,
    packagingOptions: [
      {
        id: 'pk-bp-100',
        formatName: '100 g Box',
        size: '100 g',
        netWeight: '100 g net',
        description: 'Compact 100 g retail box format (Net Weight 100 grammes).',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
    images: [
      {
        id: 'img-bp-100',
        filePath: 'assets/uploads/products/sum-mandazy-baking-powder-100g-box.png',
        publicUrl: '/assets/uploads/products/sum-mandazy-baking-powder-100g-box.png',
        altText: 'SUM Mandazy Baking Powder 100g Box Packaging',
        isPrimary: true,
        displayOrder: 1,
      },
    ],
    primaryImage: '/assets/uploads/products/sum-mandazy-baking-powder-100g-box.png',
  },
  {
    id: 'a1111113-1111-1111-1111-111111111113',
    name: 'SUM Mandazy Baking Powder (500 g Box)',
    slug: 'baking-powder-500g',
    shortDescription:
      'Commercial bakery value 500 g box of SUM Mandazy Baking Powder engineered for pastry shops, bakeries, hotels, and bulk buyers.',
    fullDescription:
      'SUM Mandazy Baking Powder (500 g Box) by Haire Trading PLC provides full-strength chemical leavening built with Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda for high-volume baking workflows.\n\nPackaged in a 500 grammes carton for commercial kitchens, pastry producers, and institutional supply across Ethiopia — free from alcohol, animal meat, and animal derivatives.',
    categoryName: 'Leavening & Raising Agents',
    categorySlug: 'leavening-agents',
    isPublished: true,
    isFeatured: true,
    displayOrder: 3,
    seoTitle: 'SUM Mandazy Baking Powder (500 g Box) | Haire Trading PLC',
    seoDescription:
      'Commercial 500 g box of SUM Mandazy Baking Powder manufactured in Addis Ababa, Ethiopia by Haire Trading PLC.',
    packagingFormatsSummary: 'Confirmed 500 g commercial bakery box (Net Weight 500 grammes) & wholesale outer cartons.',
    features: [
      'Commercial bakery value 500 g carton for high-volume kitchens & pastry shops',
      'Dependable aeration for large-batch cakes, pastries, biscuits, and mandazis',
      'Ingredients: Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Free from alcohol, animal meat, and animal derivatives',
      'Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC',
    ],
    specifications: {
      'Brand': 'Haire / SUM Mandazy',
      'Pack Format': 'Commercial Bakery Box',
      'Ingredients': 'Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Confirmed Size': '500 g Box (Net Weight 500 grammes)',
      'Barcode': '6 44197 79134 3',
      'Origin': 'Made in Ethiopia — Haire Trading PLC',
    },
    storageInstructions: 'Keep sealed in a cool, dry warehouse or pantry away from moisture.',
    downloadSheetTitle: null,
    downloadSheetUrl: null,
    packagingOptions: [
      {
        id: 'pk-bp-500',
        formatName: '500 g Box',
        size: '500 g',
        netWeight: '500 g net',
        description: 'Retail and commercial bakery carton box (Net Weight 500 grammes).',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
    images: [
      {
        id: 'img-bp-500',
        filePath: 'assets/uploads/products/sum-mandazy-baking-powder-500g-box.png',
        publicUrl: '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png',
        altText: 'SUM Mandazy Baking Powder 500g Box by Haire Trading PLC',
        isPrimary: true,
        displayOrder: 1,
      },
    ],
    primaryImage: '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png',
  },
  {
    id: 'a2222222-2222-2222-2222-222222222222',
    name: 'Sum Bicarbonate Baking Soda',
    slug: 'baking-soda',
    shortDescription:
      'Pure food-grade Sodium Bicarbonate (Sum Bicarbonate) packaged under the Haire brand for baking and culinary applications.',
    fullDescription:
      'Sum Bicarbonate Baking Soda by Haire Trading PLC supplies food-grade Sodium Bicarbonate for reliable leavening in acidic batters, cookies, and traditional recipes.\n\nPackaged under the Haire Sum Bicarbonate line; please contact our Addis Ababa sales team to confirm current wholesale box weights and carton counts.',
    categoryName: 'Leavening & Raising Agents',
    categorySlug: 'leavening-agents',
    isPublished: true,
    isFeatured: true,
    displayOrder: 4,
    seoTitle: 'Sum Bicarbonate Baking Soda | Haire Trading PLC Ethiopia',
    seoDescription:
      'Sum Bicarbonate Baking Soda supplied by Haire Trading PLC in Addis Ababa, Ethiopia for bakeries, wholesalers, and retail markets.',
    packagingFormatsSummary: 'Supplied in Haire Sum Bicarbonate retail/wholesale boxes (exact pack weights confirmed upon inquiry).',
    features: [
      'Food-grade Sodium Bicarbonate under the Haire / Sum Bicarbonate label',
      'Instant leavening action when paired with acidic recipe ingredients',
      'Ideal for biscuits, cakes, batters, and commercial kitchen preparation',
      'Consistent free-flowing powder quality',
    ],
    specifications: {
      'Brand': 'Haire / SUM Bicarbonate',
      'Chemical Identity': 'Sodium Bicarbonate',
      'Packaging Format': 'Retail & wholesale box',
      'Package Weights': 'To be confirmed by company — contact sales',
    },
    storageInstructions: 'Store in a cool, dry place protected from humidity and strong odors.',
    packagingOptions: [
      {
        id: 'pk-bs-1',
        formatName: 'Sum Bicarbonate Box',
        size: 'Pack weight to be confirmed',
        description: 'Official Haire Sum Bicarbonate boxed packaging; contact sales for case/carton quantities.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
    images: [
      {
        id: 'img-bs-1',
        filePath: 'assets/uploads/products/sum-bicarbonate-baking-soda-box.png',
        publicUrl: '/assets/uploads/products/sum-bicarbonate-baking-soda-box.png',
        altText: 'Sum Bicarbonate Baking Soda Box by Haire Trading PLC',
        isPrimary: true,
        displayOrder: 1,
      },
    ],
    primaryImage: '/assets/uploads/products/sum-bicarbonate-baking-soda-box.png',
  },
  {
    id: 'a3333333-3333-3333-3333-333333333333',
    name: 'Sun-Instant Baker’s Dry Yeast',
    slug: 'yeast',
    shortDescription:
      'Fast-acting Baker’s Dry Yeast (10 g sachet) packaged in a protective atmosphere; mix directly with 1.5 to 2 kg of flour.',
    fullDescription:
      'Sun-Instant Baker’s Dry Yeast (የመጋገሪያ ደረቅ እርሾ) by Haire Trading is designed for direct mixing into flour without prior proofing steps. Each 10 g protective-atmosphere sachet doses 1.5 to 2 kg of flour.\n\nFormulated with Saccharomyces cerevisiae and emulsifier sorbitan monostearate (E491) to support steady fermentation and reliable bread rise.',
    categoryName: 'Leavening & Raising Agents',
    categorySlug: 'leavening-agents',
    isPublished: true,
    isFeatured: true,
    displayOrder: 5,
    seoTitle: 'Sun-Instant Baker’s Dry Yeast (10g) | Haire Trading PLC',
    seoDescription:
      'Sun-Instant Baker’s Dry Yeast in 10g sachets by Haire Trading, Addis Ababa, Ethiopia. Mix directly with 1.5 to 2 kg flour.',
    packagingFormatsSummary: 'Confirmed 10 g protective-atmosphere sachets.',
    features: [
      'Direct-mix instant yeast — add straight to flour without pre-dissolving',
      'One 10 g sachet doses 1.5 to 2 kg of flour',
      'Ingredients: Saccharomyces cerevisiae, emulsifier sorbitan monostearate (E491)',
      'Packaged in a protective atmosphere for sustained fermentation viability',
    ],
    specifications: {
      'Brand': 'Haire Trading / Sun-instant',
      'Product Type': 'Baker’s Dry Yeast (የመጋገሪያ ደረቅ እርሾ)',
      'Ingredients': 'Saccharomyces cerevisiae, Emulsifier: Sorbitan Monostearate (E491)',
      'Confirmed Pack Size': '10 g Sachet',
      'Recommended Dosage': '10 g per 1.5 to 2 kg flour',
      'Barcode': '7 18852 73493 5',
      'Origin': 'Haire Trading — Addis Ababa, Ethiopia',
    },
    storageInstructions: 'Store in a cool, dry place. Keep sealed in protective packaging until use.',
    packagingOptions: [
      {
        id: 'pk-y-1',
        formatName: 'Protective Atmosphere Sachet',
        size: '10 g',
        netWeight: '10 g net',
        description: 'Confirmed 10 g sachet (10g/ግ); doses 1.5 to 2 kg flour.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
    images: [
      {
        id: 'img-y-1',
        filePath: 'assets/uploads/products/sun-instant-yeast-10g-sachet.png',
        publicUrl: '/assets/uploads/products/sun-instant-yeast-10g-sachet.png',
        altText: 'Sun-Instant Baker’s Dry Yeast 10g Sachet by Haire Trading',
        isPrimary: true,
        displayOrder: 1,
      },
    ],
    primaryImage: '/assets/uploads/products/sun-instant-yeast-10g-sachet.png',
  },
  {
    id: 'a5555555-5555-5555-5555-555555555555',
    name: 'SUNMIX Bread Improver',
    slug: 'bread-improver',
    shortDescription:
      'All-purpose 500 g Bread Improver made in Ethiopia, specially designed for local bread recipes and baking processes at 0.5% usage.',
    fullDescription:
      'SUNMIX Bread Improver (የዳቦ ማሻሻያ) is manufactured in Ethiopia by Haire Trading PLC for commercial bakeries and local bread production. It is added directly to flour at a level of 0.5% (500 g per 100 kg of flour).\n\nFormulated from maize flour, wheat flour, flour treatment agent (ascorbic acid), and enzyme processing aids to support consistent dough handling and baked bread quality.',
    categoryName: 'Bread Improvers & Conditioners',
    categorySlug: 'bread-improvers',
    isPublished: true,
    isFeatured: true,
    displayOrder: 6,
    seoTitle: 'SUNMIX Bread Improver (500g) | Haire Trading PLC Ethiopia',
    seoDescription:
      'SUNMIX all-purpose 500g Bread Improver made in Ethiopia by Haire Trading PLC. 0.5% usage rate (500g per 100kg flour).',
    packagingFormatsSummary: 'Confirmed 500 g sealed commercial pouch.',
    features: [
      'Specially designed for Ethiopian local bread recipes and processes',
      'Efficient 0.5% usage rate: one 500 g pack per 100 kg of flour',
      'Add directly to flour and mix',
      'Ingredients: Maize flour, Wheat flour, Ascorbic acid, Enzymes',
      'Made in Ethiopia by Haire Trading PLC',
    ],
    specifications: {
      'Brand': 'SUNMIX (Haire Trading PLC)',
      'Product Type': 'All-Purpose Bread Improver (የዳቦ ማሻሻያ)',
      'Ingredients': 'Maize flour, Wheat flour, Ascorbic acid, Processing aids: enzymes',
      'Confirmed Pack Size': '500 g Pouch',
      'Level of Use': '0.5% (500 g for 100 kg of flour)',
      'Barcode': '7 18852 73494 2',
      'Origin': 'Made in Ethiopia — Haire Trading PLC, Addis Ababa',
    },
    storageInstructions: 'Store in a cool, dry place.',
    packagingOptions: [
      {
        id: 'pk-bi-1',
        formatName: 'Commercial Pouch',
        size: '500 g',
        netWeight: '500 g net',
        description: 'Sealed 500 g pouch (የተጣራ ክብደት 500 ግ); treats 100 kg of flour at 0.5%.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
    images: [
      {
        id: 'img-bi-1',
        filePath: 'assets/uploads/products/sunmix-bread-improver-500g.png',
        publicUrl: '/assets/uploads/products/sunmix-bread-improver-500g.png',
        altText: 'SUNMIX Bread Improver 500g Package by Haire Trading PLC',
        isPrimary: true,
        displayOrder: 1,
      },
    ],
    primaryImage: '/assets/uploads/products/sunmix-bread-improver-500g.png',
  },
  {
    id: 'a4444444-4444-4444-4444-444444444444',
    name: 'SUM Corn Starch',
    slug: 'corn-starch',
    shortDescription:
      '100% Pure edible Corn Starch (Net: 400 g) packed in Ethiopia; 1 tablespoon delivers the thickening power of 2 tablespoons of flour.',
    fullDescription:
      'SUM Corn Starch (100% Pure, Net: 400 g) is packed in Addis Ababa, Ethiopia by Haire Trading PLC. Made strictly from edible corn starch, 1 tablespoon delivers the same thickening power as 2 tablespoons of wheat flour.\n\nSuitable for muhalabia, gravies, sauces, baking, and smooth creamy preparations, providing 355 Calories and 88 g Total Carbohydrate per 100 g serving with 0 g fat and 0 g added sugars.',
    categoryName: 'Starches & Binders',
    categorySlug: 'starches-thickeners',
    isPublished: true,
    isFeatured: true,
    displayOrder: 7,
    seoTitle: 'SUM Corn Starch 100% Pure (400g) | Haire Trading PLC',
    seoDescription:
      'SUM 100% Pure Edible Corn Starch (400g box) packed in Ethiopia by Haire Trading PLC for sauces, muhalabia, and commercial baking.',
    packagingFormatsSummary: 'Confirmed 400 g retail and commercial carton box.',
    features: [
      '100% Pure edible corn starch (single-ingredient formulation)',
      '1 tablespoon equals the thickening strength of 2 tablespoons of flour',
      'Ideal for muhalabia, gravies, sauces, puddings, and pastry fillings',
      '355 kcal & 88 g carbohydrates per 100 g; 0 g fat, 0 g sugar',
      'Packed in Addis Ababa, Ethiopia by Haire Trading PLC',
    ],
    specifications: {
      'Brand': 'Haire / SUM',
      'Ingredients': '100% Pure Edible Corn Starch',
      'Confirmed Pack Size': '400 g Box (4 servings of 100 g)',
      'Calories (per 100 g)': '355 kcal',
      'Carbohydrates (per 100 g)': '88 g (0 g Sugars, 0 g Fat, 21.1 mg Sodium)',
      'Barcode': '6 44197 79135 0',
      'Origin': 'Packed in Ethiopia — Haire Trading PLC',
    },
    storageInstructions: 'Keep in a cool, dry place.',
    packagingOptions: [
      {
        id: 'pk-cs-1',
        formatName: '400 g Box',
        size: '400 g',
        netWeight: '400 g net',
        description: 'Confirmed 400 g box format (Net: 400g) with nutrition facts and culinary guide.',
        isAvailable: true,
        displayOrder: 1,
      },
    ],
    images: [
      {
        id: 'img-cs-1',
        filePath: 'assets/uploads/products/sum-corn-starch-400g-box.png',
        publicUrl: '/assets/uploads/products/sum-corn-starch-400g-box.png',
        altText: 'SUM 100% Pure Corn Starch 400g Box by Haire Trading PLC',
        isPrimary: true,
        displayOrder: 1,
      },
    ],
    primaryImage: '/assets/uploads/products/sum-corn-starch-400g-box.png',
  },
];

interface RawProductRow {
  id: string;
  category_id?: string | null;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  is_published: boolean;
  is_featured: boolean;
  display_order: number;
  seo_title?: string | null;
  seo_description?: string | null;
  features?: unknown;
  specifications?: unknown;
  storage_instructions?: string | null;
  packaging_formats_summary?: string | null;
  cpanel_download_sheet_path?: string | null;
  download_sheet_title?: string | null;
  product_categories?:
    | { id?: string; name?: string; slug?: string }
    | Array<{ id?: string; name?: string; slug?: string }>
    | null;
  packaging_options?: Array<{
    id: string;
    format_name: string;
    size: string;
    dimensions?: string | null;
    net_weight?: string | null;
    units_per_carton?: string | null;
    description?: string | null;
    is_available: boolean;
    display_order: number;
  }> | null;
  product_images?: Array<{
    id: string;
    file_path: string;
    alt_text: string;
    is_primary: boolean;
    display_order: number;
  }> | null;
}

const PRODUCT_SELECT_FIELDS = `
  id, category_id, name, slug, short_description, full_description, is_published, is_featured, display_order,
  seo_title, seo_description, features, specifications, storage_instructions, packaging_formats_summary,
  cpanel_download_sheet_path, download_sheet_title,
  product_categories ( id, name, slug ),
  packaging_options ( id, format_name, size, dimensions, net_weight, units_per_carton, description, is_available, display_order ),
  product_images ( id, file_path, alt_text, is_primary, display_order )
`;

function withResolvedFallbackCategories(): ProductDto[] {
  return DEFAULT_PRODUCTS.map((p) => ({
    ...p,
    categoryId: p.categoryId || DEFAULT_CATEGORY_ID_BY_SLUG[p.categorySlug] || DEFAULT_CATEGORIES[0]?.id,
  }));
}

export function mapSupabaseProduct(p: RawProductRow): ProductDto {
  const rawCat = Array.isArray(p.product_categories) ? p.product_categories[0] : p.product_categories;
  const cat = rawCat as { id?: string; name?: string; slug?: string } | null;

  const images: ProductImageDto[] = (p.product_images || [])
    .map((img) => ({
      id: img.id,
      filePath: img.file_path,
      publicUrl: resolveAssetUrl(img.file_path),
      altText: img.alt_text,
      isPrimary: img.is_primary,
      displayOrder: img.display_order,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const primaryImg =
    images.find((i) => i.isPrimary)?.publicUrl ||
    images[0]?.publicUrl ||
    resolveAssetUrl(null);

  const packagingOptions: PackagingOptionDto[] = (p.packaging_options || [])
    .map((pk) => ({
      id: pk.id,
      formatName: pk.format_name,
      size: pk.size,
      dimensions: pk.dimensions,
      netWeight: pk.net_weight,
      unitsPerCarton: pk.units_per_carton,
      description: pk.description,
      isAvailable: pk.is_available,
      displayOrder: pk.display_order,
    }))
    .sort((a, b) => a.displayOrder - b.displayOrder);

  const categorySlug = cat?.slug || 'food-ingredients';

  return {
    id: p.id,
    categoryId: p.category_id || cat?.id || DEFAULT_CATEGORY_ID_BY_SLUG[categorySlug],
    name: p.name,
    slug: p.slug,
    shortDescription: p.short_description,
    fullDescription: p.full_description,
    categoryName: cat?.name || 'Food Ingredients',
    categorySlug,
    isPublished: p.is_published,
    isFeatured: p.is_featured,
    displayOrder: p.display_order,
    seoTitle: p.seo_title,
    seoDescription: p.seo_description,
    features: Array.isArray(p.features) ? p.features.filter((f): f is string => typeof f === 'string') : [],
    specifications:
      typeof p.specifications === 'object' && p.specifications !== null
        ? (p.specifications as Record<string, string>)
        : {},
    storageInstructions: p.storage_instructions,
    packagingFormatsSummary: p.packaging_formats_summary,
    downloadSheetUrl: p.cpanel_download_sheet_path ? resolveAssetUrl(p.cpanel_download_sheet_path) : null,
    downloadSheetTitle: p.download_sheet_title,
    packagingOptions,
    images,
    primaryImage: primaryImg,
  };
}

async function fetchProductsFromDatabase(publishedOnly: boolean): Promise<ProductDto[]> {
  if (!isSupabaseConfigured) {
    return withResolvedFallbackCategories();
  }
  try {
    let query = supabaseAdmin
      .from('products')
      .select(PRODUCT_SELECT_FIELDS)
      .order('display_order', { ascending: true });

    if (publishedOnly) {
      query = query.eq('is_published', true);
    }

    const { data: products, error } = await query;

    if (error || !products) {
      return withResolvedFallbackCategories();
    }

    if (products.length === 0 && publishedOnly) {
      return withResolvedFallbackCategories();
    }

    return (products as unknown as RawProductRow[]).map(mapSupabaseProduct);
  } catch (err) {
    console.warn('Supabase fetch failed, falling back to verified baseline products:', err);
    return withResolvedFallbackCategories();
  }
}

/**
 * Fetch all active product categories from Supabase PostgreSQL, with fallback
 */
export async function getAllCategories(): Promise<CategoryDto[]> {
  if (!isSupabaseConfigured) {
    return DEFAULT_CATEGORIES;
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('product_categories')
      .select('id, name, slug, description, display_order')
      .order('display_order', { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_CATEGORIES;
    }

    return data.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      displayOrder: c.display_order,
    }));
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

/**
 * Fetch all published products from Supabase PostgreSQL, with automatic fallback
 */
export async function getPublishedProducts(): Promise<ProductDto[]> {
  return fetchProductsFromDatabase(true);
}

/**
 * Fetch full product catalog (including drafts) and categories for the Admin Dashboard
 */
export async function getAdminCatalogData(): Promise<{
  products: ProductDto[];
  categories: CategoryDto[];
}> {
  const [products, categories] = await Promise.all([
    fetchProductsFromDatabase(false),
    getAllCategories(),
  ]);
  return { products, categories };
}

/**
 * Fetch a single normalized product by ID for immediate admin UI state synchronization
 */
export async function getProductByIdForAdmin(productId: string): Promise<ProductDto | null> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabaseAdmin
    .from('products')
    .select(PRODUCT_SELECT_FIELDS)
    .eq('id', productId)
    .single();

  if (error || !data) return null;
  return mapSupabaseProduct(data as unknown as RawProductRow);
}

/**
 * Fetch a single product by slug from Supabase PostgreSQL
 */
export async function getProductBySlug(slug: string): Promise<ProductDto | null> {
  const all = await getPublishedProducts();
  const found = all.find((p) => p.slug === slug);
  return found || null;
}
