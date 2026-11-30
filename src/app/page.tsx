import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCard } from '@/components/products/ProductCard';
import { PortfolioDispatchCard } from '@/components/products/PortfolioDispatchCard';
import { getPublishedProducts } from '@/lib/services/products';
import { getSiteSettings } from '@/lib/services/settings';
import {
  CheckCircle2,
  ArrowRight,
  Package,
  Truck,
  Clock,
} from 'lucide-react';

export default async function HomePage() {
  const [products, settings] = await Promise.all([
    getPublishedProducts(),
    getSiteSettings(),
  ]);

  return (
    <>
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* 1. Hero Section with GSAP Entrances & Smooth Product Slider */}
        <HeroSection
          headline={settings.heroHeadline}
          subheadline={settings.heroSubheadline}
          products={products}
        />

        {/* 2. Core Products Range (Uniform Card Grid) */}
        <section className="py-20 lg:py-28 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
              <SectionHeading
                eyebrow="Authentic Product Catalog"
                title="Haire Trading PLC Product Portfolio"
                description="Manufactured and packed in Addis Ababa, Ethiopia for commercial bakeries, food producers, wholesale stockists, and household kitchens."
              />
              <Link
                href="/products"
                className="hidden md:inline-flex items-center gap-2 text-sm font-semibold text-[#0B2149] hover:text-[#D94E1B] transition-colors group"
              >
                <span>Browse All Products</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  id={product.id}
                  name={product.name}
                  slug={product.slug}
                  shortDescription={product.shortDescription}
                  categoryName={product.categoryName}
                  imageUrl={product.primaryImage}
                  imageAlt={product.images[0]?.altText}
                  packagingFormatsSummary={product.packagingFormatsSummary}
                  packagingOptions={product.packagingOptions}
                  isFeatured={product.isFeatured}
                />
              ))}

              {products.length % 3 === 2 && (
                <PortfolioDispatchCard
                  products={products}
                  phoneString={settings.phone}
                />
              )}
            </div>

            <div className="mt-12 text-center md:hidden">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold w-full"
              >
                <span>View Complete Product Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. Confirmed Packaging Spotlight: SUM Mandazy Baking Powder (15g, 100g & 500g) */}
        <section className="py-20 bg-[#0B2149] text-[#F8FAFC] relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(#FBB040 1px, transparent 1px)`,
              backgroundSize: '24px 24px',
            }}
            aria-hidden="true"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              {/* Left Column: 3 Real Confirmed Packaging Photos */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* 15 g Sachet */}
                <div className="bg-[#14356B] border border-[#1E468A] rounded-2xl p-5 text-center space-y-4 hover:border-[#FBB040] transition-colors flex flex-col justify-between">
                  <div className="relative h-44 w-44 mx-auto">
                    <Image
                      src="/assets/uploads/products/sum-mandazy-baking-powder-15g-sachet.png"
                      alt="SUM Mandazy Baking Powder 15g Sachet"
                      fill
                      className="object-contain"
                      sizes="176px"
                    />
                  </div>
                  <div className="pt-3 border-t border-[#1E468A]">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#071633] text-[#FBB040] mb-1">
                      Single-Use Sachet
                    </span>
                    <h4 className="font-serif text-lg font-bold text-[#F8FAFC]">15 g Pack</h4>
                    <p className="text-[11px] text-[#CBD5E1] leading-relaxed mt-1">
                      Portioned for 500 g of flour across retail &amp; daily home baking.
                    </p>
                  </div>
                </div>

                {/* 100 g Box */}
                <div className="bg-[#14356B] border border-[#1E468A] rounded-2xl p-5 text-center space-y-4 hover:border-[#FBB040] transition-colors flex flex-col justify-between">
                  <div className="relative h-44 w-44 mx-auto">
                    <Image
                      src="/assets/uploads/products/sum-mandazy-baking-powder-100g-box.png"
                      alt="SUM Mandazy Baking Powder 100g Box"
                      fill
                      className="object-contain"
                      sizes="176px"
                    />
                  </div>
                  <div className="pt-3 border-t border-[#1E468A]">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#071633] text-[#FBB040] mb-1">
                      Retail Carton Box
                    </span>
                    <h4 className="font-serif text-lg font-bold text-[#F8FAFC]">100 g Box</h4>
                    <p className="text-[11px] text-[#CBD5E1] leading-relaxed mt-1">
                      Compact 100 grammes carton for pastries, cakes, and mandazis.
                    </p>
                  </div>
                </div>

                {/* 500 g Box */}
                <div className="bg-[#14356B] border border-[#1E468A] rounded-2xl p-5 text-center space-y-4 hover:border-[#FBB040] transition-colors flex flex-col justify-between">
                  <div className="relative h-44 w-44 mx-auto">
                    <Image
                      src="/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png"
                      alt="SUM Mandazy Baking Powder 500g Box"
                      fill
                      className="object-contain"
                      sizes="176px"
                    />
                  </div>
                  <div className="pt-3 border-t border-[#1E468A]">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-[#071633] text-[#FBB040] mb-1">
                      Bakery Value Size
                    </span>
                    <h4 className="font-serif text-lg font-bold text-[#F8FAFC]">500 g Box</h4>
                    <p className="text-[11px] text-[#CBD5E1] leading-relaxed mt-1">
                      500 grammes box built for commercial kitchens, pastry shops &amp; bulk buyers.
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Architectural Narrative */}
              <div className="lg:col-span-5 space-y-6">
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FBB040]">
                  <Package className="w-4 h-4 text-[#FBB040]" />
                  <span>SUM Mandazy Packaging Range</span>
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#F8FAFC] leading-tight">
                  Sized for Every Scale — From 15 g Sachets to 500 g Bakery Boxes
                </h2>

                <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                  SUM Mandazy Baking Powder is formulated with Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda — suitable for making cakes, pastries, biscuits, puddings, and mandazis.
                </p>

                <div className="space-y-3 pt-1">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#FBB040] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#F8FAFC]">
                      Confirmed pack sizes: 15 g sachet (for 500 g flour), 100 g box, and 500 g box
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#FBB040] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#F8FAFC]">
                      Free from alcohol, animal meat, and animal derivatives
                    </span>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#FBB040] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#F8FAFC]">
                      Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/products/baking-powder"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#FBB040] text-[#0B2149] font-bold text-sm hover:bg-[#F59E0B] transition-colors"
                  >
                    <span>View Baking Powder Details</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Company Overview & Ingredient Lineup Pillars */}
        <section className="py-20 lg:py-28 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-6 space-y-6">
                <SectionHeading
                  eyebrow="Company Overview"
                  title="Made & Packed in Addis Ababa for Ethiopia’s Baking Trade"
                  description={settings.aboutExcerpt}
                />

                <p className="text-sm text-[#475569] leading-relaxed">
                  {settings.qualityPhilosophy}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0]">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF4FF] text-[#0B2149] flex items-center justify-center mb-2">
                      <Truck className="w-4 h-4 text-[#2563EB]" />
                    </div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1">
                      Supply Reach
                    </h4>
                    <p className="text-xs text-[#64748B]">
                      {settings.serviceAreas}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-white border border-[#E2E8F0]">
                    <div className="w-8 h-8 rounded-lg bg-[#FFF4E0] text-[#0B2149] flex items-center justify-center mb-2">
                      <Clock className="w-4 h-4 text-[#D94E1B]" />
                    </div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1">
                      Business Hours
                    </h4>
                    <p className="text-xs text-[#64748B]">
                      {settings.businessHours}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B2149] hover:text-[#D94E1B] transition-colors"
                  >
                    <span>Read More About Haire Trading PLC</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right Side: Verified Product Usage Highlights */}
              <div className="lg:col-span-6 space-y-4">
                <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D94E1B]">
                    01 • SUNMIX Bread Improver (500 g)
                  </span>
                  <h4 className="font-serif text-xl font-bold text-[#0B2149]">
                    Formulated for Local Bread Recipes at 0.5% Dosage
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    All-purpose bread improver made in Ethiopia using maize flour, wheat flour, ascorbic acid, and enzyme processing aids. Add 500 g directly per 100 kg of flour and mix.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">
                    02 • Sun-Instant Baker’s Dry Yeast (10 g)
                  </span>
                  <h4 className="font-serif text-xl font-bold text-[#0B2149]">
                    Direct-Mix Instant Fermentation in Protective Atmosphere
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Formulated with Saccharomyces cerevisiae and emulsifier E491. Mix each 10 g sachet directly with 1.5 to 2 kg of flour without pre-soaking.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D94E1B]">
                    03 • SUM 100% Pure Corn Starch (400 g) &amp; Sum Bicarbonate
                  </span>
                  <h4 className="font-serif text-xl font-bold text-[#0B2149]">
                    Pure Thickening Power &amp; Baking Soda Essentials
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    100% pure edible corn starch (1 tbsp equals the thickening of 2 tbsp flour) for muhalabia, sauces, and baking—alongside Sum Bicarbonate Baking Soda.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Wholesale Business Inquiry CTA Banner */}
        <section className="py-20 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[#0B2149] rounded-3xl p-8 sm:p-12 lg:p-16 text-[#F8FAFC] relative overflow-hidden shadow-2xl">
              <div
                className="absolute right-0 top-0 w-96 h-96 bg-gradient-to-bl from-[#F25C2A]/20 via-[#3B76F6]/15 to-transparent rounded-full blur-3xl pointer-events-none"
                aria-hidden="true"
              />

              <div className="max-w-2xl space-y-6 relative z-10">
                <span className="inline-block px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#14356B] text-[#FBB040] border border-[#1E468A]">
                  B2B Commercial Procurement
                </span>

                <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F8FAFC]">
                  Partner with Haire Trading PLC for Wholesale Supply
                </h2>

                <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                  Request wholesale pricing and dispatch availability for SUM Mandazy Baking Powder (15 g / 100 g / 500 g), Sum Bicarbonate Baking Soda, Sun-Instant Yeast (10 g), SUNMIX Bread Improver (500 g), or SUM Corn Starch (400 g).
                </p>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <Link
                    href="/contact"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md bg-[#FBB040] text-[#0B2149] font-bold text-sm hover:bg-[#F59E0B] transition-all shadow-md"
                  >
                    <span>Submit Business Inquiry</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    href="/products"
                    className="inline-flex items-center justify-center gap-2 px-8 py-4 rounded-md border border-[#75ABFF]/40 text-[#F8FAFC] font-semibold text-sm hover:bg-[#14356B] transition-all"
                  >
                    <span>Review Product Specs</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
