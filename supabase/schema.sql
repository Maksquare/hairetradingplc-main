-- ==============================================================================
-- HAIRE TRADING PLC — SUPABASE POSTGRESQL DATABASE SCHEMA
-- Version: 1.0.0
-- Security: Row Level Security (RLS) enabled on all tables
-- ==============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ------------------------------------------------------------------------------
-- 1. ADMIN PROFILES (Links directly to Supabase auth.users)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'ADMIN' CHECK (role IN ('ADMIN', 'SUPER_ADMIN')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all admin profiles"
    ON public.admin_profiles FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can update their own profile"
    ON public.admin_profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id);

-- ------------------------------------------------------------------------------
-- 2. PRODUCT CATEGORIES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_product_categories_slug ON public.product_categories(slug);
CREATE INDEX IF NOT EXISTS idx_product_categories_order ON public.product_categories(display_order);

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view product categories"
    ON public.product_categories FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Admins can insert product categories"
    ON public.product_categories FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Admins can update product categories"
    ON public.product_categories FOR UPDATE
    TO authenticated
    USING (true);

CREATE POLICY "Admins can delete product categories"
    ON public.product_categories FOR DELETE
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 3. PRODUCTS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    category_id UUID NOT NULL REFERENCES public.product_categories(id) ON DELETE RESTRICT,
    is_published BOOLEAN NOT NULL DEFAULT true,
    is_featured BOOLEAN NOT NULL DEFAULT false,
    display_order INT NOT NULL DEFAULT 0,
    seo_title TEXT,
    seo_description TEXT,
    features JSONB DEFAULT '[]'::jsonb, -- Array of string benefits/features
    specifications JSONB DEFAULT '{}'::jsonb, -- Key-value technical specifications
    storage_instructions TEXT,
    packaging_formats_summary TEXT,
    cpanel_download_sheet_path TEXT, -- Stored as cPanel relative path e.g. assets/uploads/documents/sheet.pdf
    download_sheet_title TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_published ON public.products(is_published);
CREATE INDEX IF NOT EXISTS idx_products_order ON public.products(display_order);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view published products"
    ON public.products FOR SELECT
    TO anon, authenticated
    USING (is_published = true OR auth.role() = 'authenticated');

CREATE POLICY "Admins can insert products"
    ON public.products FOR INSERT
    TO authenticated
    WITH CHECK (true);

CREATE POLICY "Admins can update products"
    ON public.products FOR UPDATE
    TO authenticated
    USING (true);

CREATE POLICY "Admins can delete products"
    ON public.products FOR DELETE
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 4. PACKAGING OPTIONS (Specifically supporting confirmed 100g plastic bag & carton)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.packaging_options (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    format_name TEXT NOT NULL, -- e.g., "Plastic Packaging (Pouch)", "Carton Packaging"
    size TEXT NOT NULL, -- e.g., "100 g", "Commercial Wholesale Carton"
    dimensions TEXT,
    net_weight TEXT,
    units_per_carton TEXT,
    description TEXT,
    is_available BOOLEAN NOT NULL DEFAULT true,
    display_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_packaging_product ON public.packaging_options(product_id);

ALTER TABLE public.packaging_options ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view available packaging options"
    ON public.packaging_options FOR SELECT
    TO anon, authenticated
    USING (is_available = true OR auth.role() = 'authenticated');

CREATE POLICY "Admins can manage packaging options"
    ON public.packaging_options FOR ALL
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 5. PRODUCT IMAGES (Stored on cPanel server, relative path saved in Supabase)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL, -- Relative path on cPanel e.g. assets/uploads/products/bp-100g.webp
    alt_text TEXT NOT NULL,
    is_primary BOOLEAN NOT NULL DEFAULT false,
    display_order INT NOT NULL DEFAULT 0,
    file_size_bytes BIGINT,
    mime_type TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_product_images_order ON public.product_images(display_order);

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view product images"
    ON public.product_images FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Admins can manage product images"
    ON public.product_images FOR ALL
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 6. PRODUCT DOCUMENTS (Stored on cPanel server, relative path saved in Supabase)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.product_documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    file_path TEXT NOT NULL, -- Relative path on cPanel e.g. assets/uploads/documents/bp-tds.pdf
    file_type TEXT NOT NULL DEFAULT 'PDF',
    file_size_bytes BIGINT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.product_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view product documents"
    ON public.product_documents FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Admins can manage product documents"
    ON public.product_documents FOR ALL
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 7. CUSTOMER INQUIRIES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name TEXT NOT NULL,
    company TEXT,
    email TEXT NOT NULL,
    phone TEXT,
    inquiry_type TEXT NOT NULL DEFAULT 'PRODUCT_INFORMATION' CHECK (inquiry_type IN ('PRODUCT_INFORMATION', 'WHOLESALE_ORDER', 'DISTRIBUTION', 'GENERAL')),
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    product_name TEXT,
    message TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'RESPONDED', 'CLOSED', 'SPAM')),
    privacy_consent BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status ON public.inquiries(status);
CREATE INDEX IF NOT EXISTS idx_inquiries_created_at ON public.inquiries(created_at DESC);

ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can insert inquiries"
    ON public.inquiries FOR INSERT
    TO anon, authenticated
    WITH CHECK (true);

CREATE POLICY "Admins can view inquiries"
    ON public.inquiries FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can update inquiries"
    ON public.inquiries FOR UPDATE
    TO authenticated
    USING (true);

CREATE POLICY "Admins can delete inquiries"
    ON public.inquiries FOR DELETE
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 8. INQUIRY INTERNAL NOTES
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.inquiry_notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    inquiry_id UUID NOT NULL REFERENCES public.inquiries(id) ON DELETE CASCADE,
    author_name TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.inquiry_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage inquiry notes"
    ON public.inquiry_notes FOR ALL
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 9. WEBSITE & SITE SETTINGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    company_name TEXT NOT NULL DEFAULT 'Haire Trading PLC',
    tagline TEXT NOT NULL DEFAULT 'Food Ingredients & Baking Formulations Made in Ethiopia',
    hero_headline TEXT NOT NULL DEFAULT 'Trusted Baking Ingredients Manufactured & Packed in Ethiopia',
    hero_subheadline TEXT NOT NULL DEFAULT 'Producing SUM Mandazy Baking Powder, Sum Bicarbonate Baking Soda, Sun-Instant Baker’s Dry Yeast, SUNMIX Bread Improver, and 100% Pure SUM Corn Starch for commercial bakeries, retailers, and households.',
    about_excerpt TEXT NOT NULL DEFAULT 'Haire Trading PLC (ሀይሬ ትሬዲንግ ኃ/የተ/የግ/ማ) is an Ethiopian food-ingredient manufacturer and packer based in Addis Ababa, supplying bakeries, distributors, and retail markets with consistent baking essentials.',
    quality_philosophy TEXT NOT NULL DEFAULT 'Every Haire Trading PLC product is manufactured and packed in protective, moisture-barrier packaging to preserve active strength and shelf stability. As printed on our packaging, our baking formulations are free from alcohol, animal meat, and animal derivatives.',
    phone TEXT NOT NULL DEFAULT '+251 930 12 69 69 / +251 930 33 69 69',
    email TEXT NOT NULL DEFAULT 'inquiries@hairetrading.com [Company to confirm]',
    address TEXT NOT NULL DEFAULT 'Addis Ababa, Ethiopia [Exact street address to be confirmed]',
    business_hours TEXT NOT NULL DEFAULT 'Monday – Friday: 8:30 AM – 5:30 PM (EAT) | Saturday: 8:30 AM – 1:00 PM',
    service_areas TEXT NOT NULL DEFAULT 'Addis Ababa, Oromia, and national regional commercial distribution hubs across Ethiopia',
    official_notice TEXT,
    social_linkedin TEXT,
    social_telegram TEXT,
    social_facebook TEXT,
    show_why_work_with_us BOOLEAN NOT NULL DEFAULT false, -- Safe default: hidden until verified claims are confirmed
    show_quality_section BOOLEAN NOT NULL DEFAULT true,
    show_leadership BOOLEAN NOT NULL DEFAULT false,
    section_media JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS section_media JSONB NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view site settings"
    ON public.site_settings FOR SELECT
    TO anon, authenticated
    USING (true);

CREATE POLICY "Admins can update site settings"
    ON public.site_settings FOR UPDATE
    TO authenticated
    USING (true);

-- ------------------------------------------------------------------------------
-- 10. AUDIT LOGS
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    user_name TEXT,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details TEXT,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view audit logs"
    ON public.audit_logs FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins and server can insert audit logs"
    ON public.audit_logs FOR INSERT
    TO authenticated
    WITH CHECK (true);

-- ------------------------------------------------------------------------------
-- 11. EXPLICIT ROLE GRANTS FOR SUPABASE API ROLES (Required alongside RLS)
-- ------------------------------------------------------------------------------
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

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT ALL ON TABLES TO authenticated, service_role;


