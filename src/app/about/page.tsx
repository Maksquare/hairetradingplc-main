import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { getSiteSettings } from '@/lib/services/settings';
import {
  ShieldCheckIcon,
  CheckCircleIcon,
  TruckIcon,
  LayersStackIcon,
  InfoIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
} from '@/components/icons/AppIcons';

export const metadata: Metadata = {
  title: 'About Our Company & Quality Standards | Haire Trading PLC',
  description:
    'Learn about Haire Trading PLC (Addis Ababa, Ethiopia), manufacturer and packer of SUM Mandazy Baking Powder, Sum Bicarbonate Baking Soda, Sun-Instant Baker’s Dry Yeast, SUNMIX Bread Improver, and SUM Corn Starch.',
};

export const revalidate = 60;

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const aboutHeroImage = settings.sectionMedia.about_hero_image;

  return (
    <>
      <Navbar />

      <main id="main-content" className="flex-1 bg-[#F8FAFC] pb-16 sm:pb-24">
        {/* Page Hero */}
        <section className="bg-gradient-to-b from-[#F8FAFC] to-[#EEF4FF] pt-10 pb-10 sm:pt-16 sm:pb-16 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div
              className={
                aboutHeroImage.imageUrl
                  ? 'grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center'
                  : ''
              }
            >
              <div className={aboutHeroImage.imageUrl ? 'lg:col-span-7 space-y-3 sm:space-y-4' : 'max-w-3xl space-y-3 sm:space-y-4'}>
                <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B]">
                  Corporate Profile
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0B2149] leading-tight">
                  Supplying Consistent Food Ingredients to Ethiopia’s Baking Sector
                </h1>
                <p className="text-sm sm:text-base md:text-lg text-[#475569] leading-relaxed">
                  Haire Trading PLC operates as a specialized supplier and manufacturer of food ingredients, focusing on leavening formulations and pure functional starches that commercial food businesses rely on every single day.
                </p>
              </div>

              {aboutHeroImage.imageUrl && (
                <div className="lg:col-span-5">
                  <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-white border border-[#E2E8F0] shadow-md">
                    <Image
                      src={aboutHeroImage.imageUrl}
                      alt={aboutHeroImage.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Company Overview & Operational Focus */}
        <section className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <SectionHeading
                eyebrow="Our Background"
                title="Commercial Reliability Built on Ingredient Discipline"
                description={settings.aboutExcerpt}
              />

              <p className="text-sm sm:text-base text-[#475569] leading-relaxed">
                In commercial bakery operations, ingredient fluctuation causes production waste, unpredictable loaf volume, and altered flavor profiles. Haire Trading PLC was structured to solve this supply vulnerability by delivering standardized, verified food ingredients packaged to withstand transport across regional corridors.
              </p>

              <div className="space-y-3 pt-2">
                <div className="group flex items-start gap-3 text-sm text-[#0B2149]">
                  <CheckCircleIcon className="w-5 h-5 text-[#D94E1B] shrink-0 mt-0.5 icon-emblem" />
                  <span>
                    Five core product lines: SUM Mandazy Baking Powder, Sum Bicarbonate Baking Soda, Sun-Instant Baker&apos;s Dry Yeast, SUNMIX Bread Improver, and SUM 100% Pure Corn Starch.
                  </span>
                </div>
                <div className="group flex items-start gap-3 text-sm text-[#0B2149]">
                  <CheckCircleIcon className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5 icon-emblem" />
                  <span>
                    Multiple confirmed packaging formats including 15 g Special sachets, 100 g boxes, and 500 g boxes for Baking Powder, 10 g yeast sachets, 500 g bread improver pouches, and 400 g corn starch boxes.
                  </span>
                </div>
                <div className="group flex items-start gap-3 text-sm text-[#0B2149]">
                  <CheckCircleIcon className="w-5 h-5 text-[#D94E1B] shrink-0 mt-0.5 icon-emblem" />
                  <span>
                    Manufactured and packed in Addis Ababa, Ethiopia — free from alcohol, animal meat, and animal derivatives as printed on packaging.
                  </span>
                </div>
              </div>
            </div>

            {/* Right Column: Mission, Vision & Core Values */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-3 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D94E1B]">
                  Mission
                </span>
                <h3 className="font-serif text-xl font-bold text-[#0B2149]">
                  Reliable Food Ingredients for Every Commercial Batch
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  To supply Ethiopia&apos;s food producers with pure, predictable, and reliably packaged baking ingredients that guarantee superior culinary results and commercial production stability.
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-3 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#2563EB]">
                  Vision
                </span>
                <h3 className="font-serif text-xl font-bold text-[#0B2149]">
                  To Be Ethiopia&apos;s Most Trusted Leavening Partner
                </h3>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                  Setting the benchmark for batch consistency, customer service, and protective packaging integrity across the Horn of Africa&apos;s commercial baking supply chains.
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 space-y-3 shadow-xs">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#D94E1B]">
                  Core Values
                </span>
                <ul className="text-xs sm:text-sm text-[#475569] space-y-2">
                  <li><strong>Batch Consistency:</strong> Predictable performance in every bag and carton.</li>
                  <li><strong>Supply Integrity:</strong> Moisture-barrier packaging that guards ingredient strength.</li>
                  <li><strong>Customer Responsiveness:</strong> Transparent B2B terms and reliable delivery schedules.</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Quality & Sourcing Philosophy (Anchor ID #quality) */}
        <section id="quality" className="py-12 sm:py-16 bg-[#0B2149] text-[#F8FAFC] scroll-mt-20 sm:scroll-mt-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mb-8 sm:mb-12 space-y-3">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#FBB040]">
                Quality Philosophy
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F8FAFC]">
                Our Sourcing, Packaging &amp; Hygiene Standards
              </h2>
              <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                {settings.qualityPhilosophy}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
              <div className="group bg-[#14356B] border border-[#1E468A] hover:border-[#FBB040]/50 rounded-2xl p-6 space-y-3 transition-all duration-200 hover:-translate-y-0.5">
                <div className="w-10 h-10 rounded-lg bg-[#071633] text-[#FBB040] flex items-center justify-center">
                  <ShieldCheckIcon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#F8FAFC]">
                  Chemical &amp; Granular Purity
                </h3>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  Every batch of Sodium Bicarbonate, Leavening Acid, and Corn Starch complies with strict food-grade specifications, ensuring rapid dissolution without residual bitterness.
                </p>
              </div>

              <div className="group bg-[#14356B] border border-[#1E468A] hover:border-[#FBB040]/50 rounded-2xl p-6 space-y-3 transition-all duration-200 hover:-translate-y-0.5">
                <div className="w-10 h-10 rounded-lg bg-[#071633] text-[#FBB040] flex items-center justify-center">
                  <LayersStackIcon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#F8FAFC]">
                  Moisture-Barrier Protection
                </h3>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  Leavening powders deteriorate when exposed to ambient moisture. Our packaging utilizes heat-sealed barrier films that seal out humidity and lock in active leavening potency.
                </p>
              </div>

              <div className="group bg-[#14356B] border border-[#1E468A] hover:border-[#FBB040]/50 rounded-2xl p-6 space-y-3 transition-all duration-200 hover:-translate-y-0.5">
                <div className="w-10 h-10 rounded-lg bg-[#071633] text-[#FBB040] flex items-center justify-center">
                  <TruckIcon className="w-5 h-5" />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#F8FAFC]">
                  Protected Regional Transit
                </h3>
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  Bulk transport cartons are designed with crush-resistant corrugated flute structures to safeguard retail pouches during road transit across Ethiopian distribution routes.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Transparent Compliance Notice & Next Steps */}
        <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="group bg-[#EEF4FF] border border-[#CBD5E1] rounded-xl p-6 flex items-start gap-4 text-xs text-[#475569]">
            <InfoIcon className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5 icon-emblem" />
            <p className="leading-relaxed">
              <strong>Corporate Disclosure:</strong> Haire Trading PLC adheres strictly to truthful representation. Laboratory reports, specific batch certificates of analysis (CoA), and official documentation are available upon commercial verification. Direct inquiries can be submitted via our{' '}
              <Link href="/contact" className="font-semibold text-[#0B2149] underline decoration-[#D94E1B]/60 hover:text-[#D94E1B] transition-colors">
                contact page
              </Link>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-xs">
            <div className="space-y-1">
              <h3 className="font-serif text-lg sm:text-xl font-bold text-[#0B2149]">
                Ready to Order or Request Specifications?
              </h3>
              <p className="text-xs sm:text-sm text-[#475569]">
                Explore our baking formulation catalog or contact our Addis Ababa sales team directly.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <Link
                href="/products"
                className="group min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#CBD5E1] text-[#0B2149] text-sm font-semibold hover:bg-[#EEF4FF] hover:border-[#2563EB]/50 transition-all"
              >
                <span>Browse Products</span>
                <ArrowRightIcon className="w-4 h-4 text-[#D94E1B]" />
              </Link>
              <Link
                href="/contact"
                className="btn-luxury group min-h-[44px] inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold hover:bg-[#14356B] transition-all shadow-xs"
              >
                <span>Request Wholesale Quote</span>
                <ArrowUpRightIcon className="w-4 h-4 text-[#FBB040]" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

