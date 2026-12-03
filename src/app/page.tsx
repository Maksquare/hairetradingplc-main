import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { ProductCard } from '@/components/products/ProductCard';
import { PortfolioDispatchCard } from '@/components/products/PortfolioDispatchCard';
import { BakingPowderSpecialBanner } from '@/components/products/BakingPowderSpecialBanner';
import { getPublishedProducts } from '@/lib/services/products';
import { getSiteSettings } from '@/lib/services/settings';
import {
  CheckCircleIcon,
  ArrowRightIcon,
  PackageIcon,
  TruckIcon,
  ClockIcon,
} from '@/components/icons/AppIcons';

export const revalidate = 60;

export default async function HomePage() {
  const [products, settings] = await Promise.all([
    getPublishedProducts(),
    getSiteSettings(),
  ]);

  const { sectionMedia } = settings;
  const spotlightCards = [
    sectionMedia.packaging_spotlight_1,
    sectionMedia.packaging_spotlight_2,
    sectionMedia.packaging_spotlight_3,
  ];

  return (
    <>
      <Navbar />

      <main id="main-content" className="flex-1">
        {/* 1. Hero Section with GSAP Entrances & Smooth Product Slider */}
        <HeroSection
          headline={settings.heroHeadline}
          subheadline={settings.heroSubheadline}
          products={products}
          heroBannerImage={sectionMedia.hero_banner_image.imageUrl}
          heroBannerAlt={sectionMedia.hero_banner_image.alt}
          customSlides={settings.heroSliderSlides}
          sectionMedia={sectionMedia}
        />

        {/* 2. Core Products Range (Uniform Card Grid) */}
        <section className="py-12 sm:py-20 lg:py-28 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-8 sm:mb-12 lg:mb-16">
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
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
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

              {products.length % 3 !== 0 && (
                <div className={products.length % 3 === 1 ? 'md:col-span-2 lg:col-span-2' : ''}>
                  <PortfolioDispatchCard
                    products={products}
                    phoneString={settings.phone}
                    logoUrl={sectionMedia.company_logo.imageUrl}
                    logoAlt={sectionMedia.company_logo.alt}
                    isWide={products.length % 3 === 1}
                  />
                </div>
              )}
            </div>

            <div className="mt-8 sm:mt-12 text-center md:hidden">
              <Link
                href="/products"
                className="group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold active:scale-[0.985] transition-all w-full"
              >
                <span>View Complete Product Catalog</span>
                <ArrowRightIcon className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 3. Confirmed Packaging Spotlight: SUM Mandazy Baking Powder (15g Special, 100g & 500g) */}
        <section className="py-12 sm:py-20 bg-[#0B2149] text-[#F8FAFC] relative overflow-hidden">
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(#FBB040 1px, transparent 1px)`,
              backgroundSize: '24px 24px',
            }}
            aria-hidden="true"
          />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
              {/* Left Column: 3 Individual Baking Powder Spotlight Cards */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                {spotlightCards.map((card, idx) => {
                  const targetSlugs = [
                    '/products/baking-powder-15g',
                    '/products/baking-powder-100g',
                    '/products/baking-powder-500g',
                  ];
                  const href = targetSlugs[idx] || '/products/baking-powder-15g';
                  const isSpecialCard = idx === 0;
                  return (
                    <Link
                      key={idx}
                      href={href}
                      className={`group rounded-2xl p-4 sm:p-5 text-center space-y-3 sm:space-y-4 transition-all duration-300 flex flex-col justify-between hover:-translate-y-1 ${
                        isSpecialCard
                          ? 'bg-gradient-to-b from-[#173D7A] to-[#112E5E] border border-[#FBB040]/70 hover:border-[#FBB040] shadow-lg'
                          : 'bg-[#14356B] border border-[#1E468A] hover:border-[#FBB040]'
                      }`}
                    >
                      <div className="relative h-36 w-36 sm:h-44 sm:w-44 mx-auto flex items-center justify-center transition-transform duration-300 group-hover:scale-105">
                        {card.imageUrl ? (
                          <Image
                            src={card.imageUrl}
                            alt={card.alt}
                            fill
                            className="object-contain"
                            sizes="176px"
                          />
                        ) : (
                          <PackageIcon className="w-12 h-12 text-[#FBB040]/50" />
                        )}
                      </div>
                      <div className="pt-3 border-t border-[#1E468A]">
                        {card.badge && (
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider mb-1 ${
                              isSpecialCard
                                ? 'bg-[#FBB040] text-[#0B2149]'
                                : 'bg-[#071633] text-[#FBB040]'
                            }`}
                          >
                            {isSpecialCard ? 'Special Product' : card.badge}
                          </span>
                        )}
                        <h4 className="font-serif text-lg font-bold text-[#F8FAFC] group-hover:text-[#FBB040] transition-colors">
                          {card.title}
                        </h4>
                        <p className="text-[11px] text-[#CBD5E1] leading-relaxed mt-1">
                          {card.description}
                        </p>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Right Column: Architectural Narrative */}
              <div className="lg:col-span-5 space-y-6">
                <div className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#FBB040]">
                  <PackageIcon className="w-4 h-4 text-[#FBB040]" />
                  <span>SUM Mandazy Packaging Range</span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F8FAFC] leading-tight">
                  Sized for Every Scale — From 15 g Special Sachets to 500 g Bakery Boxes
                </h2>

                <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                  SUM Mandazy Baking Powder is formulated with Corn Starch, Phosphate of Sodium, and Bicarbonate of Soda — suitable for making cakes, pastries, biscuits, puddings, and mandazis.
                </p>

                <div className="space-y-3 pt-1">
                  <div className="group flex items-start gap-3">
                    <CheckCircleIcon className="w-5 h-5 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                    <span className="text-xs sm:text-sm text-[#F8FAFC]">
                      Confirmed pack sizes: 15 g Special Sachet (for 500 g flour), 100 g box, and 500 g box
                    </span>
                  </div>
                  <div className="group flex items-start gap-3">
                    <CheckCircleIcon className="w-5 h-5 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                    <span className="text-xs sm:text-sm text-[#F8FAFC]">
                      Free from alcohol, animal meat, and animal derivatives
                    </span>
                  </div>
                  <div className="group flex items-start gap-3">
                    <CheckCircleIcon className="w-5 h-5 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                    <span className="text-xs sm:text-sm text-[#F8FAFC]">
                      Manufactured in Addis Ababa, Ethiopia by Haire Trading PLC
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <Link
                    href="/products/baking-powder-15g"
                    className="group min-h-[48px] w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-md bg-[#FBB040] text-[#0B2149] font-bold text-sm hover:bg-[#F59E0B] active:scale-[0.985] transition-all"
                  >
                    <span>Explore 15 g Special Baking Powder</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>

            {/* Signature 15 g Special Edition & Interactive 3-Weight Scale Explorer */}
            <BakingPowderSpecialBanner />
          </div>
        </section>

        {/* 4. Company Overview & Ingredient Lineup Pillars */}
        <section className="py-12 sm:py-20 lg:py-28 bg-[#F8FAFC]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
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
                  <div className="group p-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 transition-all hover:-translate-y-0.5">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF4FF] text-[#0B2149] flex items-center justify-center mb-2">
                      <TruckIcon className="w-4 h-4 text-[#2563EB]" />
                    </div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1">
                      Supply Reach
                    </h4>
                    <p className="text-xs text-[#64748B]">
                      {settings.serviceAreas}
                    </p>
                  </div>

                  <div className="group p-4 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#F25C2A]/50 transition-all hover:-translate-y-0.5">
                    <div className="w-8 h-8 rounded-lg bg-[#FFF4E0] text-[#0B2149] flex items-center justify-center mb-2">
                      <ClockIcon className="w-4 h-4 text-[#D94E1B]" />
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
                    className="group inline-flex items-center gap-2 text-sm font-semibold text-[#0B2149] hover:text-[#D94E1B] transition-colors"
                  >
                    <span>Read More About Haire Trading PLC</span>
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right Side: Optional Uploaded Overview Visual + Verified Product Usage Highlights */}
              <div className="lg:col-span-6 space-y-4">
                {sectionMedia.overview_image.imageUrl && (
                  <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden bg-white border border-[#E2E8F0] shadow-xs">
                    <Image
                      src={sectionMedia.overview_image.imageUrl}
                      alt={sectionMedia.overview_image.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D94E1B]">
                    01 • SUNMIX Bread Improver (500 g)
                  </span>
                  <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0B2149]">
                    Formulated for Local Bread Recipes at 0.5% Dosage
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    All-purpose bread improver made in Ethiopia using maize flour, wheat flour, ascorbic acid, and enzyme processing aids. Add 500 g directly per 100 kg of flour and mix.
                  </p>
                </div>

                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">
                    02 • Sun-Instant Baker’s Dry Yeast (10 g)
                  </span>
                  <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0B2149]">
                    Direct-Mix Instant Fermentation in Protective Atmosphere
                  </h4>
                  <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                    Formulated with Saccharomyces cerevisiae and emulsifier E491. Mix each 10 g sachet directly with 1.5 to 2 kg of flour without pre-soaking.
                  </p>
                </div>

                <div className="p-5 sm:p-6 rounded-2xl bg-white border border-[#E2E8F0] shadow-xs space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D94E1B]">
                    03 • SUM 100% Pure Corn Starch (400 g) &amp; Sum Bicarbonate
                  </span>
                  <h4 className="font-serif text-lg sm:text-xl font-bold text-[#0B2149]">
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
        <section className="py-12 sm:py-20 bg-[#F8FAFC] border-t border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-[#0B2149] rounded-2xl sm:rounded-3xl p-6 sm:p-12 lg:p-16 text-[#F8FAFC] relative overflow-hidden shadow-2xl">
              <div
                className="pointer-events-none absolute right-0 top-0 w-72 h-72 sm:w-96 sm:h-96 bg-gradient-to-bl from-[#F25C2A]/20 via-[#3B76F6]/15 to-transparent rounded-full blur-3xl"
                aria-hidden="true"
              />

              {!sectionMedia.cta_banner_image.imageUrl && (
                <div
                  className="pointer-events-none absolute -right-12 -bottom-16 w-64 h-64 sm:w-80 sm:h-80 opacity-[0.045] select-none"
                  aria-hidden="true"
                >
                  <Image
                    src="/logo/hiwhite@4x.png"
                    alt=""
                    fill
                    sizes="320px"
                    className="object-contain"
                  />
                </div>
              )}

              <div
                className={`relative z-10 ${
                  sectionMedia.cta_banner_image.imageUrl
                    ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center'
                    : ''
                }`}
              >
                <div
                  className={`space-y-4 sm:space-y-6 ${
                    sectionMedia.cta_banner_image.imageUrl ? 'lg:col-span-7' : 'max-w-2xl'
                  }`}
                >
                  <span className="inline-block px-3 py-1 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider bg-[#14356B] text-[#FBB040] border border-[#1E468A]">
                    B2B Commercial Procurement
                  </span>

                  <h2 className="font-serif text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#F8FAFC]">
                    Partner with Haire Trading PLC for Wholesale Supply
                  </h2>

                  <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                    Request wholesale pricing and dispatch availability for SUM Mandazy Baking Powder (15 g Special / 100 g / 500 g), Sum Bicarbonate Baking Soda, Sun-Instant Yeast (10 g), SUNMIX Bread Improver (500 g), or SUM Corn Starch (400 g).
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
                    <Link
                      href="/contact"
                      className="group min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-8 sm:py-4 rounded-md bg-[#FBB040] text-[#0B2149] font-bold text-sm hover:bg-[#F59E0B] active:scale-[0.985] transition-all shadow-md hover:shadow-lg"
                    >
                      <span>Submit Business Inquiry</span>
                      <ArrowRightIcon className="w-4 h-4" />
                    </Link>

                    <Link
                      href="/products"
                      className="min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-8 sm:py-4 rounded-md border border-[#75ABFF]/40 text-[#F8FAFC] font-semibold text-sm hover:bg-[#14356B] transition-all"
                    >
                      <span>Review Product Specs</span>
                    </Link>
                  </div>
                </div>

                {sectionMedia.cta_banner_image.imageUrl && (
                  <div className="lg:col-span-5">
                    <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#14356B] border border-[#1E468A] shadow-xl">
                      <Image
                        src={sectionMedia.cta_banner_image.imageUrl}
                        alt={sectionMedia.cta_banner_image.alt}
                        fill
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
