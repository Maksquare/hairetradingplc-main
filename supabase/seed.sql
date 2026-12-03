-- ==============================================================================
-- HAIRE TRADING PLC — SUPABASE SEED DATA
-- Version: 2.0.0
-- Updated from authentic product packaging & photography
-- ==============================================================================

-- 1. Product Categories
INSERT INTO public.product_categories (id, name, slug, description, display_order)
VALUES
    ('c1111111-1111-1111-1111-111111111111', 'Leavening & Raising Agents', 'leavening-agents', 'Baking powder, baking soda, and instant dry yeast for dependable aeration and dough fermentation.', 1),
    ('c3333333-3333-3333-3333-333333333333', 'Bread Improvers & Conditioners', 'bread-improvers', 'All-purpose bakery bread improvers formulated for Ethiopian flour and local baking processes.', 2),
    ('c2222222-2222-2222-2222-222222222222', 'Starches & Binders', 'starches-thickeners', '100% pure edible corn starch for thickening, custards, gravies, and delicate pastry baking.', 3)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    display_order = EXCLUDED.display_order;

-- 2. Products
-- Product 1a: SUM Mandazy Baking Powder (15 g Special Sachet)
INSERT INTO public.products (
    id, name, slug, short_description, full_description, category_id,
    is_published, is_featured, display_order, seo_title, seo_description,
    features, specifications, storage_instructions, packaging_formats_summary
)
VALUES (
    'a1111111-1111-1111-1111-111111111111',
    'SUM Mandazy Baking Powder (15 g Sachet)',
    'baking-powder-15g',
    'Signature Special Edition 15 g sachet portioned for 500 g of flour — pure baking powder made in Ethiopia for cakes, pastries, biscuits, and mandazis.',
    'SUM Mandazy Baking Powder (15 g Special Sachet) by Haire Trading PLC is formulated with Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda to deliver dependable leavening in an exact single-use 500 g flour portion.\n\nCrafted as our signature Special Product sachet for Ethiopian retail counters and home kitchens, each protective-sealed packet is free from alcohol, animal meat, and animal derivatives.',
    'c1111111-1111-1111-1111-111111111111',
    true, true, 1,
    'SUM Mandazy Baking Powder (15 g Special Sachet) | Haire Trading PLC',
    'Signature 15 g Special Edition sachet of SUM Mandazy Baking Powder portioned for 500 g of flour. Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC.',
    '["Signature Special Product — 15 g single-batch sachet (for 500 g flour)", "Formulated for cakes, pastries, puddings, biscuits, and mandazis", "Ingredients: Corn Starch, Phosphate of Sodium, Bicarbonate of Soda", "Free from alcohol, animal meat, and animal derivatives", "Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC"]'::jsonb,
    '{"Brand": "Haire / SUM Mandazy", "Edition": "Special Product — 15 g Sachet", "Ingredients": "Corn Starch, Phosphate of Sodium, Bicarbonate of Soda", "Confirmed Size": "15 g Sachet", "Recommended Dosage": "1 sachet (15 g) per 500 g flour", "Barcode": "6 44197 79134 3", "Origin": "Made in Ethiopia — Haire Trading PLC"}'::jsonb,
    'Store in a cool, dry place away from strong odors and humidity.',
    'Special Edition 15 g moisture-sealed sachet (1 pack per 500 g flour).'
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    display_order = EXCLUDED.display_order,
    seo_title = EXCLUDED.seo_title,
    seo_description = EXCLUDED.seo_description,
    features = EXCLUDED.features,
    specifications = EXCLUDED.specifications,
    storage_instructions = EXCLUDED.storage_instructions,
    packaging_formats_summary = EXCLUDED.packaging_formats_summary;

DELETE FROM public.packaging_options WHERE product_id = 'a1111111-1111-1111-1111-111111111111';
INSERT INTO public.packaging_options (product_id, format_name, size, net_weight, description, is_available, display_order)
VALUES
    ('a1111111-1111-1111-1111-111111111111', '15 g Sachet', '15 g', '15 g net', 'Our signature special product sachet, moisture-sealed and proportioned for 500 g of flour.', true, 1);

DELETE FROM public.product_images WHERE product_id = 'a1111111-1111-1111-1111-111111111111';
INSERT INTO public.product_images (product_id, file_path, alt_text, is_primary, display_order)
VALUES
    ('a1111111-1111-1111-1111-111111111111', 'assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png', 'SUM Mandazy Baking Powder 15g Sachet for 500g Flour', true, 1);

-- Product 1b: SUM Mandazy Baking Powder (100 g Box)
INSERT INTO public.products (
    id, name, slug, short_description, full_description, category_id,
    is_published, is_featured, display_order, seo_title, seo_description,
    features, specifications, storage_instructions, packaging_formats_summary
)
VALUES (
    'a1111112-1111-1111-1111-111111111112',
    'SUM Mandazy Baking Powder (100 g Box)',
    'baking-powder-100g',
    'Compact 100 g retail box of SUM Mandazy Baking Powder crafted in Ethiopia for regular household baking of cakes, pastries, biscuits, and mandazis.',
    'SUM Mandazy Baking Powder (100 g Box) by Haire Trading PLC brings balanced raising performance using Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda in a handy pantry carton.\n\nDesigned for frequent home bakers, cafes, and regional grocery shelves across Ethiopia, the formulation contains no alcohol, animal meat, or animal derivatives.',
    'c1111111-1111-1111-1111-111111111111',
    true, true, 2,
    'SUM Mandazy Baking Powder (100 g Box) | Haire Trading PLC',
    'Compact 100 g retail carton of SUM Mandazy Baking Powder manufactured in Addis Ababa, Ethiopia by Haire Trading PLC.',
    '["Compact 100 g retail carton ideal for pantry storage & grocery distribution", "Consistent lift across cakes, pastries, puddings, biscuits, and mandazis", "Ingredients: Corn Starch, Phosphate of Sodium, Bicarbonate of Soda", "Free from alcohol, animal meat, and animal derivatives", "Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC"]'::jsonb,
    '{"Brand": "Haire / SUM Mandazy", "Pack Format": "Retail Carton Box", "Ingredients": "Corn Starch, Phosphate of Sodium, Bicarbonate of Soda", "Confirmed Size": "100 g Box (Net Weight 100 grammes)", "Barcode": "6 44197 79134 3", "Origin": "Made in Ethiopia — Haire Trading PLC"}'::jsonb,
    'Store tightly closed in a cool, dry place away from strong odors and humidity.',
    'Confirmed 100 g retail carton box (Net Weight 100 grammes).'
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    display_order = EXCLUDED.display_order,
    seo_title = EXCLUDED.seo_title,
    seo_description = EXCLUDED.seo_description,
    features = EXCLUDED.features,
    specifications = EXCLUDED.specifications,
    storage_instructions = EXCLUDED.storage_instructions,
    packaging_formats_summary = EXCLUDED.packaging_formats_summary;

DELETE FROM public.packaging_options WHERE product_id = 'a1111112-1111-1111-1111-111111111112';
INSERT INTO public.packaging_options (product_id, format_name, size, net_weight, description, is_available, display_order)
VALUES
    ('a1111112-1111-1111-1111-111111111112', '100 g Box', '100 g', '100 g net', 'Compact 100 g retail box format (Net Weight 100 grammes).', true, 1);

DELETE FROM public.product_images WHERE product_id = 'a1111112-1111-1111-1111-111111111112';
INSERT INTO public.product_images (product_id, file_path, alt_text, is_primary, display_order)
VALUES
    ('a1111112-1111-1111-1111-111111111112', 'assets/uploads/products/sum-mandazy-baking-powder-100g-box.png', 'SUM Mandazy Baking Powder 100g Box Packaging', true, 1);

-- Product 1c: SUM Mandazy Baking Powder (500 g Box)
INSERT INTO public.products (
    id, name, slug, short_description, full_description, category_id,
    is_published, is_featured, display_order, seo_title, seo_description,
    features, specifications, storage_instructions, packaging_formats_summary
)
VALUES (
    'a1111113-1111-1111-1111-111111111113',
    'SUM Mandazy Baking Powder (500 g Box)',
    'baking-powder-500g',
    'Commercial bakery value 500 g box of SUM Mandazy Baking Powder engineered for pastry shops, bakeries, hotels, and bulk buyers.',
    'SUM Mandazy Baking Powder (500 g Box) by Haire Trading PLC provides full-strength chemical leavening built with Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda for high-volume baking workflows.\n\nPackaged in a 500 grammes carton for commercial kitchens, pastry producers, and institutional supply across Ethiopia — free from alcohol, animal meat, and animal derivatives.',
    'c1111111-1111-1111-1111-111111111111',
    true, true, 3,
    'SUM Mandazy Baking Powder (500 g Box) | Haire Trading PLC',
    'Commercial 500 g box of SUM Mandazy Baking Powder manufactured in Addis Ababa, Ethiopia by Haire Trading PLC.',
    '["Commercial bakery value 500 g carton for high-volume kitchens & pastry shops", "Dependable aeration for large-batch cakes, pastries, biscuits, and mandazis", "Ingredients: Corn Starch, Phosphate of Sodium, Bicarbonate of Soda", "Free from alcohol, animal meat, and animal derivatives", "Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC"]'::jsonb,
    '{"Brand": "Haire / SUM Mandazy", "Pack Format": "Commercial Bakery Box", "Ingredients": "Corn Starch, Phosphate of Sodium, Bicarbonate of Soda", "Confirmed Size": "500 g Box (Net Weight 500 grammes)", "Barcode": "6 44197 79134 3", "Origin": "Made in Ethiopia — Haire Trading PLC"}'::jsonb,
    'Keep sealed in a cool, dry warehouse or pantry away from moisture.',
    'Confirmed 500 g commercial bakery box (Net Weight 500 grammes) & wholesale outer cartons.'
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    display_order = EXCLUDED.display_order,
    seo_title = EXCLUDED.seo_title,
    seo_description = EXCLUDED.seo_description,
    features = EXCLUDED.features,
    specifications = EXCLUDED.specifications,
    storage_instructions = EXCLUDED.storage_instructions,
    packaging_formats_summary = EXCLUDED.packaging_formats_summary;

DELETE FROM public.packaging_options WHERE product_id = 'a1111113-1111-1111-1111-111111111113';
INSERT INTO public.packaging_options (product_id, format_name, size, net_weight, description, is_available, display_order)
VALUES
    ('a1111113-1111-1111-1111-111111111113', '500 g Box', '500 g', '500 g net', 'Retail and commercial bakery carton box (Net Weight 500 grammes).', true, 1);

DELETE FROM public.product_images WHERE product_id = 'a1111113-1111-1111-1111-111111111113';
INSERT INTO public.product_images (product_id, file_path, alt_text, is_primary, display_order)
VALUES
    ('a1111113-1111-1111-1111-111111111113', 'assets/uploads/products/sum-mandazy-baking-powder-500g-box.png', 'SUM Mandazy Baking Powder 500g Box by Haire Trading PLC', true, 1);

-- Product 2: Sum Bicarbonate Baking Soda
INSERT INTO public.products (
    id, name, slug, short_description, full_description, category_id,
    is_published, is_featured, display_order, seo_title, seo_description,
    features, specifications, storage_instructions, packaging_formats_summary
)
VALUES (
    'a2222222-2222-2222-2222-222222222222',
    'Sum Bicarbonate Baking Soda',
    'baking-soda',
    'Pure food-grade Sodium Bicarbonate (Sum Bicarbonate) packaged under the Haire brand for baking and culinary applications.',
    'Sum Bicarbonate Baking Soda by Haire Trading PLC supplies food-grade Sodium Bicarbonate for reliable leavening in acidic batters, cookies, and traditional recipes.\n\nPackaged under the Haire Sum Bicarbonate line; please contact our Addis Ababa sales team to confirm current wholesale box weights and carton counts.',
    'c1111111-1111-1111-1111-111111111111',
    true, true, 4,
    'Sum Bicarbonate Baking Soda | Haire Trading PLC Ethiopia',
    'Sum Bicarbonate Baking Soda supplied by Haire Trading PLC in Addis Ababa, Ethiopia for bakeries, wholesalers, and retail markets.',
    '["Food-grade Sodium Bicarbonate under the Haire / Sum Bicarbonate label", "Instant leavening action when paired with acidic recipe ingredients", "Ideal for biscuits, cakes, batters, and commercial kitchen preparation", "Consistent free-flowing powder quality"]'::jsonb,
    '{"Brand": "Haire / SUM Bicarbonate", "Chemical Identity": "Sodium Bicarbonate", "Packaging Format": "Retail & wholesale box", "Package Weights": "To be confirmed by company — contact sales"}'::jsonb,
    'Store in a cool, dry place protected from humidity and strong odors.',
    'Supplied in Haire Sum Bicarbonate retail/wholesale boxes (exact pack weights confirmed upon inquiry).'
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    features = EXCLUDED.features,
    specifications = EXCLUDED.specifications,
    packaging_formats_summary = EXCLUDED.packaging_formats_summary;

DELETE FROM public.packaging_options WHERE product_id = 'a2222222-2222-2222-2222-222222222222';
INSERT INTO public.packaging_options (product_id, format_name, size, description, is_available, display_order)
VALUES
    ('a2222222-2222-2222-2222-222222222222', 'Sum Bicarbonate Box', 'Pack weight to be confirmed', 'Official Haire Sum Bicarbonate boxed packaging; contact sales for case/carton quantities.', true, 1);

DELETE FROM public.product_images WHERE product_id = 'a2222222-2222-2222-2222-222222222222';
INSERT INTO public.product_images (product_id, file_path, alt_text, is_primary, display_order)
VALUES
    ('a2222222-2222-2222-2222-222222222222', 'assets/uploads/products/sum-bicarbonate-baking-soda-box.png', 'Sum Bicarbonate Baking Soda Box by Haire Trading PLC', true, 1);

-- Product 3: Sun-Instant Baker's Dry Yeast (10g Sachet)
INSERT INTO public.products (
    id, name, slug, short_description, full_description, category_id,
    is_published, is_featured, display_order, seo_title, seo_description,
    features, specifications, storage_instructions, packaging_formats_summary
)
VALUES (
    'a3333333-3333-3333-3333-333333333333',
    'Sun-Instant Baker’s Dry Yeast',
    'yeast',
    'Fast-acting Baker’s Dry Yeast (10 g sachet) packaged in a protective atmosphere; mix directly with 1.5 to 2 kg of flour.',
    'Sun-Instant Baker’s Dry Yeast (የመጋገሪያ ደረቅ እርሾ) by Haire Trading is designed for direct mixing into flour without prior proofing steps. Each 10 g protective-atmosphere sachet doses 1.5 to 2 kg of flour.\n\nFormulated with Saccharomyces cerevisiae and emulsifier sorbitan monostearate (E491) to support steady fermentation and reliable bread rise.',
    'c1111111-1111-1111-1111-111111111111',
    true, true, 5,
    'Sun-Instant Baker’s Dry Yeast (10g) | Haire Trading PLC',
    'Sun-Instant Baker’s Dry Yeast in 10g sachets by Haire Trading, Addis Ababa, Ethiopia. Mix directly with 1.5 to 2 kg flour.',
    '["Direct-mix instant yeast — add straight to flour without pre-dissolving", "One 10 g sachet doses 1.5 to 2 kg of flour", "Ingredients: Saccharomyces cerevisiae, emulsifier sorbitan monostearate (E491)", "Packaged in a protective atmosphere for sustained fermentation viability"]'::jsonb,
    '{"Brand": "Haire Trading / Sun-instant", "Product Type": "Baker’s Dry Yeast (የመጋገሪያ ደረቅ እርሾ)", "Ingredients": "Saccharomyces cerevisiae, Emulsifier: Sorbitan Monostearate (E491)", "Confirmed Pack Size": "10 g Sachet", "Recommended Dosage": "10 g per 1.5 to 2 kg flour", "Barcode": "7 18852 73493 5", "Origin": "Haire Trading — Addis Ababa, Ethiopia"}'::jsonb,
    'Store in a cool, dry place. Keep sealed in protective packaging until use.',
    'Confirmed 10 g protective-atmosphere sachets.'
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    features = EXCLUDED.features,
    specifications = EXCLUDED.specifications,
    packaging_formats_summary = EXCLUDED.packaging_formats_summary;

DELETE FROM public.packaging_options WHERE product_id = 'a3333333-3333-3333-3333-333333333333';
INSERT INTO public.packaging_options (product_id, format_name, size, net_weight, description, is_available, display_order)
VALUES
    ('a3333333-3333-3333-3333-333333333333', 'Protective Atmosphere Sachet', '10 g', '10 g net', 'Confirmed 10 g sachet (10g/ግ); doses 1.5 to 2 kg flour.', true, 1);

DELETE FROM public.product_images WHERE product_id = 'a3333333-3333-3333-3333-333333333333';
INSERT INTO public.product_images (product_id, file_path, alt_text, is_primary, display_order)
VALUES
    ('a3333333-3333-3333-3333-333333333333', 'assets/uploads/products/sun-instant-yeast-10g-sachet.png', 'Sun-Instant Baker’s Dry Yeast 10g Sachet by Haire Trading', true, 1);

-- Product 4: SUNMIX Bread Improver (500g Pouch)
INSERT INTO public.products (
    id, name, slug, short_description, full_description, category_id,
    is_published, is_featured, display_order, seo_title, seo_description,
    features, specifications, storage_instructions, packaging_formats_summary
)
VALUES (
    'a5555555-5555-5555-5555-555555555555',
    'SUNMIX Bread Improver',
    'bread-improver',
    'All-purpose 500 g Bread Improver made in Ethiopia, specially designed for local bread recipes and baking processes at 0.5% usage.',
    'SUNMIX Bread Improver (የዳቦ ማሻሻያ) is manufactured in Ethiopia by Haire Trading PLC for commercial bakeries and local bread production. It is added directly to flour at a level of 0.5% (500 g per 100 kg of flour).\n\nFormulated from maize flour, wheat flour, flour treatment agent (ascorbic acid), and enzyme processing aids to support consistent dough handling and baked bread quality.',
    'c3333333-3333-3333-3333-333333333333',
    true, true, 6,
    'SUNMIX Bread Improver (500g) | Haire Trading PLC Ethiopia',
    'SUNMIX all-purpose 500g Bread Improver made in Ethiopia by Haire Trading PLC. 0.5% usage rate (500g per 100kg flour).',
    '["Specially designed for Ethiopian local bread recipes and processes", "Efficient 0.5% usage rate: one 500 g pack per 100 kg of flour", "Add directly to flour and mix", "Ingredients: Maize flour, Wheat flour, Ascorbic acid, Enzymes", "Made in Ethiopia by Haire Trading PLC"]'::jsonb,
    '{"Brand": "SUNMIX (Haire Trading PLC)", "Product Type": "All-Purpose Bread Improver (የዳቦ ማሻሻያ)", "Ingredients": "Maize flour, Wheat flour, Ascorbic acid, Processing aids: enzymes", "Confirmed Pack Size": "500 g Pouch", "Level of Use": "0.5% (500 g for 100 kg of flour)", "Barcode": "7 18852 73494 2", "Origin": "Made in Ethiopia — Haire Trading PLC, Addis Ababa"}'::jsonb,
    'Store in a cool, dry place.',
    'Confirmed 500 g sealed commercial pouch.'
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    category_id = EXCLUDED.category_id,
    features = EXCLUDED.features,
    specifications = EXCLUDED.specifications,
    packaging_formats_summary = EXCLUDED.packaging_formats_summary;

DELETE FROM public.packaging_options WHERE product_id = 'a5555555-5555-5555-5555-555555555555';
INSERT INTO public.packaging_options (product_id, format_name, size, net_weight, description, is_available, display_order)
VALUES
    ('a5555555-5555-5555-5555-555555555555', 'Commercial Pouch', '500 g', '500 g net', 'Sealed 500 g pouch (የተጣራ ክብደት 500 ግ); treats 100 kg of flour at 0.5%.', true, 1);

DELETE FROM public.product_images WHERE product_id = 'a5555555-5555-5555-5555-555555555555';
INSERT INTO public.product_images (product_id, file_path, alt_text, is_primary, display_order)
VALUES
    ('a5555555-5555-5555-5555-555555555555', 'assets/uploads/products/sunmix-bread-improver-500g.png', 'SUNMIX Bread Improver 500g Package by Haire Trading PLC', true, 1);

-- Product 5: SUM Corn Starch 100% Pure (400g Box)
INSERT INTO public.products (
    id, name, slug, short_description, full_description, category_id,
    is_published, is_featured, display_order, seo_title, seo_description,
    features, specifications, storage_instructions, packaging_formats_summary
)
VALUES (
    'a4444444-4444-4444-4444-444444444444',
    'SUM Corn Starch',
    'corn-starch',
    '100% Pure edible Corn Starch (Net: 400 g) packed in Ethiopia; 1 tablespoon delivers the thickening power of 2 tablespoons of flour.',
    'SUM Corn Starch (100% Pure, Net: 400 g) is packed in Addis Ababa, Ethiopia by Haire Trading PLC. Made strictly from edible corn starch, 1 tablespoon delivers the same thickening power as 2 tablespoons of wheat flour.\n\nSuitable for muhalabia, gravies, sauces, baking, and smooth creamy preparations, providing 355 Calories and 88 g Total Carbohydrate per 100 g serving with 0 g fat and 0 g added sugars.',
    'c2222222-2222-2222-2222-222222222222',
    true, true, 7,
    'SUM Corn Starch 100% Pure (400g) | Haire Trading PLC',
    'SUM 100% Pure Edible Corn Starch (400g box) packed in Ethiopia by Haire Trading PLC for sauces, muhalabia, and commercial baking.',
    '["100% Pure edible corn starch (single-ingredient formulation)", "1 tablespoon equals the thickening strength of 2 tablespoons of flour", "Ideal for muhalabia, gravies, sauces, puddings, and pastry fillings", "355 kcal & 88 g carbohydrates per 100 g; 0 g fat, 0 g sugar", "Packed in Addis Ababa, Ethiopia by Haire Trading PLC"]'::jsonb,
    '{"Brand": "Haire / SUM", "Ingredients": "100% Pure Edible Corn Starch", "Confirmed Pack Size": "400 g Box (4 servings of 100 g)", "Calories (per 100 g)": "355 kcal", "Carbohydrates (per 100 g)": "88 g (0 g Sugars, 0 g Fat, 21.1 mg Sodium)", "Barcode": "6 44197 79135 0", "Origin": "Packed in Ethiopia — Haire Trading PLC"}'::jsonb,
    'Keep in a cool, dry place.',
    'Confirmed 400 g retail and commercial carton box.'
)
ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    short_description = EXCLUDED.short_description,
    full_description = EXCLUDED.full_description,
    category_id = EXCLUDED.category_id,
    features = EXCLUDED.features,
    specifications = EXCLUDED.specifications,
    packaging_formats_summary = EXCLUDED.packaging_formats_summary;

DELETE FROM public.packaging_options WHERE product_id = 'a4444444-4444-4444-4444-444444444444';
INSERT INTO public.packaging_options (product_id, format_name, size, net_weight, description, is_available, display_order)
VALUES
    ('a4444444-4444-4444-4444-444444444444', '400 g Box', '400 g', '400 g net', 'Confirmed 400 g box format (Net: 400g) with nutrition facts and culinary guide.', true, 1);

DELETE FROM public.product_images WHERE product_id = 'a4444444-4444-4444-4444-444444444444';
INSERT INTO public.product_images (product_id, file_path, alt_text, is_primary, display_order)
VALUES
    ('a4444444-4444-4444-4444-444444444444', 'assets/uploads/products/sum-corn-starch-400g-box.png', 'SUM 100% Pure Corn Starch 400g Box by Haire Trading PLC', true, 1);

-- 3. Site Settings (Verified company details extracted from packaging)
ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS section_media JSONB NOT NULL DEFAULT '{}'::jsonb;

INSERT INTO public.site_settings (
    id, company_name, tagline, hero_headline, hero_subheadline, about_excerpt,
    quality_philosophy, phone, email, address, business_hours, service_areas,
    show_why_work_with_us, show_quality_section, show_leadership
)
VALUES (
    'default',
    'Haire Trading PLC',
    'Food Ingredients & Baking Formulations Made in Ethiopia',
    'Trusted Baking Ingredients Manufactured & Packed in Ethiopia',
    'Producing SUM Mandazy Baking Powder, Sum Bicarbonate Baking Soda, Sun-Instant Baker’s Dry Yeast, SUNMIX Bread Improver, and 100% Pure SUM Corn Starch for commercial bakeries, retailers, and households.',
    'Haire Trading PLC (ሀይሬ ትሬዲንግ ኃ/የተ/የግ/ማ) is an Ethiopian food-ingredient manufacturer and packer based in Addis Ababa, supplying bakeries, distributors, and retail markets with consistent baking essentials.',
    'Every Haire Trading PLC product is manufactured and packed in protective, moisture-barrier packaging to preserve active strength and shelf stability. As printed on our packaging, our baking formulations are free from alcohol, animal meat, and animal derivatives.',
    '+251 930 12 69 69 / +251 930 33 69 69',
    'inquiries@hairetrading.com [Company to confirm]',
    'Addis Ababa, Ethiopia [Exact street address to be confirmed]',
    'Monday – Friday: 8:30 AM – 5:30 PM (EAT) | Saturday: 8:30 AM – 1:00 PM',
    'Addis Ababa and commercial distribution across Ethiopia',
    false,
    true,
    false
)
ON CONFLICT (id) DO UPDATE SET
    company_name = EXCLUDED.company_name,
    tagline = EXCLUDED.tagline,
    hero_headline = EXCLUDED.hero_headline,
    hero_subheadline = EXCLUDED.hero_subheadline,
    about_excerpt = EXCLUDED.about_excerpt,
    quality_philosophy = EXCLUDED.quality_philosophy,
    phone = EXCLUDED.phone,
    address = EXCLUDED.address;

-- 4. Initial Sample Inquiries
INSERT INTO public.inquiries (
    id, full_name, company, email, phone, inquiry_type, product_id, product_name, message, status, privacy_consent
)
VALUES (
    'e1111111-1111-1111-1111-111111111111',
    'Dawit Mengistu',
    'Addis Sunrise Bakery & Confectionery',
    'procurement@addissunrise.com',
    '+251 91 123 4567',
    'WHOLESALE_ORDER',
    'a1111111-1111-1111-1111-111111111111',
    'SUM Mandazy Baking Powder',
    'We operate 4 commercial bakery branches across Addis Ababa. We are requesting price tiers and delivery schedules for 500 g and 100 g boxes of SUM Mandazy Baking Powder per month.',
    'NEW',
    true
)
ON CONFLICT (id) DO NOTHING;

DELETE FROM public.inquiry_notes WHERE inquiry_id = 'e1111111-1111-1111-1111-111111111111';
INSERT INTO public.inquiry_notes (inquiry_id, author_name, content)
VALUES (
    'e1111111-1111-1111-1111-111111111111',
    'System Administrator',
    'Wholesale commercial inquiry received for SUM Mandazy Baking Powder.'
);

-- 5. Ensure explicit Supabase API role grants are applied cleanly alongside RLS
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO service_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO authenticated;

GRANT SELECT ON TABLE
    public.product_categories,
    public.products,
    public.packaging_options,
    public.product_images,
    public.product_documents,
    public.site_settings
TO anon;

GRANT INSERT ON TABLE public.inquiries TO anon;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon;

