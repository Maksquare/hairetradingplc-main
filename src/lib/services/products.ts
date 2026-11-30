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

// Verified Haire Trading PLC product catalog extracted from actual product packaging
export const DEFAULT_PRODUCTS: ProductDto[] = [
  {
    id: 'p1111111-1111-1111-1111-111111111111',
    name: 'SUM Mandazy Baking Powder',
    slug: 'baking-powder',
    shortDescription:
      'Pure, balanced baking powder manufactured in Ethiopia for making all kinds of cakes, pastries, puddings, biscuits, and mandazis.',
    fullDescription:
      'SUM Mandazy Baking Powder by Haire Trading PLC is formulated with Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda to deliver dependable leavening across commercial bakeries and household kitchens.\n\nSuitable for cakes, pastries, biscuits, puddings, and mandazis, each 15 g sachet is proportioned for 500 g of flour. As stated on packaging, Haire Trading PLC products contain no alcohol, meat, or animal derivatives.',
    categoryName: 'Leavening & Raising Agents',
    categorySlug: 'leavening-agents',
    isPublished: true,
    isFeatured: true,
    displayOrder: 1,
    seoTitle: 'SUM Mandazy Baking Powder — 15g, 100g & 500g | Haire Trading PLC',
    seoDescription:
      'SUM Mandazy Baking Powder manufactured in Addis Ababa, Ethiopia by Haire Trading PLC. Available in 15 g sachets, 100 g boxes, and 500 g boxes.',
    packagingFormatsSummary: 'Available in 15 g sachets, 100 g boxes, 500 g boxes, and wholesale outer cartons.',
    features: [
      'Formulated for cakes, pastries, puddings, biscuits, and mandazis',
      '15 g sachet ratio: one pack per 500 g of flour',
      'Ingredients: Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Free from alcohol, animal meat, and animal derivatives',
      'Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC',
    ],
    specifications: {
      'Brand': 'Haire / SUM Mandazy',
      'Ingredients': 'Corn Starch, Phosphate of Sodium, Bicarbonate of Soda',
      'Confirmed Sizes': '15 g Sachet, 100 g Box, 500 g Box',
      'Dosage (15 g Sachet)': '1 sachet (15 g) per 500 g flour',
      'Barcode': '6 44197 79134 3',
      'Origin': 'Made in Ethiopia — Haire Trading PLC',
    },
    storageInstructions: 'Store in a cool, dry place away from strong odors and humidity.',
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
      {
        id: 'pk-bp-100',
        formatName: '100 g Box',
        size: '100 g',
        netWeight: '100 g net',
        description: 'Compact 100 g retail box format (Net Weight 100 grammes).',
        isAvailable: true,
        displayOrder: 2,
      },
      {
        id: 'pk-bp-15',
        formatName: '15 g Sachet',
        size: '15 g',
        netWeight: '15 g net',
        description: 'Single-batch moisture-sealed sachet proportioned for 500 g of flour.',
        isAvailable: true,
        displayOrder: 3,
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
      {
        id: 'img-bp-100',
        filePath: 'assets/uploads/products/sum-mandazy-baking-powder-100g-box.png',
        publicUrl: '/assets/uploads/products/sum-mandazy-baking-powder-100g-box.png',
        altText: 'SUM Mandazy Baking Powder 100g Box Packaging',
        isPrimary: false,
        displayOrder: 2,
      },
      {
        id: 'img-bp-15',
        filePath: 'assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png',
        publicUrl: '/assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png',
        altText: 'SUM Mandazy Baking Powder 15g Sachet for 500g Flour',
        isPrimary: false,
        displayOrder: 3,
      },
    ],
    primaryImage: '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png',
  },
  {
    id: 'p2222222-2222-2222-2222-222222222222',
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
    displayOrder: 2,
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
    id: 'p3333333-3333-3333-3333-333333333333',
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
    displayOrder: 3,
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
    id: 'p5555555-5555-5555-5555-555555555555',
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
    displayOrder: 4,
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
    id: 'p4444444-4444-4444-4444-444444444444',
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
    displayOrder: 5,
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

/**
 * Fetch all published products from Supabase PostgreSQL, with automatic fallback
 */
export async function getPublishedProducts(): Promise<ProductDto[]> {
  if (!isSupabaseConfigured) {
    return DEFAULT_PRODUCTS;
  }
  try {
    const { data: products, error } = await supabaseAdmin
      .from('products')
      .select(`
        id, name, slug, short_description, full_description, is_published, is_featured, display_order,
        seo_title, seo_description, features, specifications, storage_instructions, packaging_formats_summary,
        cpanel_download_sheet_path, download_sheet_title,
        product_categories ( name, slug ),
        packaging_options ( id, format_name, size, dimensions, net_weight, units_per_carton, description, is_available, display_order ),
        product_images ( id, file_path, alt_text, is_primary, display_order )
      `)
      .eq('is_published', true)
      .order('display_order', { ascending: true });

    if (error || !products || products.length === 0) {
      return DEFAULT_PRODUCTS;
    }

    return products.map((p) => {
      const rawCat = Array.isArray(p.product_categories) ? p.product_categories[0] : p.product_categories;
      const cat = rawCat as { name?: string; slug?: string } | null;
      const images: ProductImageDto[] = (p.product_images || []).map((img: { id: string; file_path: string; alt_text: string; is_primary: boolean; display_order: number }) => ({
        id: img.id,
        filePath: img.file_path,
        publicUrl: resolveAssetUrl(img.file_path),
        altText: img.alt_text,
        isPrimary: img.is_primary,
        displayOrder: img.display_order,
      }));

      const primaryImg = images.find((i) => i.isPrimary)?.publicUrl || images[0]?.publicUrl || resolveAssetUrl(null);

      const packagingOptions: PackagingOptionDto[] = (p.packaging_options || []).map((pk: { id: string; format_name: string; size: string; dimensions?: string | null; net_weight?: string | null; units_per_carton?: string | null; description?: string | null; is_available: boolean; display_order: number }) => ({
        id: pk.id,
        formatName: pk.format_name,
        size: pk.size,
        dimensions: pk.dimensions,
        netWeight: pk.net_weight,
        unitsPerCarton: pk.units_per_carton,
        description: pk.description,
        isAvailable: pk.is_available,
        displayOrder: pk.display_order,
      }));

      return {
        id: p.id,
        name: p.name,
        slug: p.slug,
        shortDescription: p.short_description,
        fullDescription: p.full_description,
        categoryName: cat?.name || 'Food Ingredients',
        categorySlug: cat?.slug || 'food-ingredients',
        isPublished: p.is_published,
        isFeatured: p.is_featured,
        displayOrder: p.display_order,
        seoTitle: p.seo_title,
        seoDescription: p.seo_description,
        features: Array.isArray(p.features) ? p.features : [],
        specifications: typeof p.specifications === 'object' && p.specifications !== null ? (p.specifications as Record<string, string>) : {},
        storageInstructions: p.storage_instructions,
        packagingFormatsSummary: p.packaging_formats_summary,
        downloadSheetUrl: p.cpanel_download_sheet_path ? resolveAssetUrl(p.cpanel_download_sheet_path) : null,
        downloadSheetTitle: p.download_sheet_title,
        packagingOptions,
        images,
        primaryImage: primaryImg,
      };
    });
  } catch (err) {
    console.warn('Supabase fetch failed, falling back to verified baseline products:', err);
    return DEFAULT_PRODUCTS;
  }
}

/**
 * Fetch a single product by slug from Supabase PostgreSQL
 */
export async function getProductBySlug(slug: string): Promise<ProductDto | null> {
  const all = await getPublishedProducts();
  const found = all.find((p) => p.slug === slug);
  return found || null;
}
