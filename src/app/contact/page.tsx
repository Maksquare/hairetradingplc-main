import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ContactForm } from '@/components/forms/ContactForm';
import { getPublishedProducts } from '@/lib/services/products';
import { getSiteSettings } from '@/lib/services/settings';
import { formatTelHref, getConfirmedEmail, parsePhoneNumbers } from '@/lib/formatters';
import {
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  ClockIcon,
  CheckCircleIcon,
} from '@/components/icons/AppIcons';

export const metadata: Metadata = {
  title: 'Contact Commercial Sales & Submit Inquiries | Haire Trading PLC',
  description:
    'Contact Haire Trading PLC (+251 930 12 69 69 / +251 930 33 69 69) in Addis Ababa, Ethiopia for wholesale pricing and distribution of SUM Mandazy Baking Powder, Baking Soda, Sun-Instant Yeast, SUNMIX Bread Improver, and SUM Corn Starch.',
};

export default async function ContactPage() {
  const [products, settings] = await Promise.all([
    getPublishedProducts(),
    getSiteSettings(),
  ]);

  const productOptions = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
  }));
  const phoneNumbers = parsePhoneNumbers(settings.phone);
  const confirmedEmail = getConfirmedEmail(settings.email);

  return (
    <>
      <Navbar />

      <main id="main-content" className="flex-1 bg-[#F8FAFC] pb-16 sm:pb-24">
        {/* Page Hero */}
        <section className="bg-gradient-to-b from-[#F8FAFC] to-[#EEF4FF] pt-10 pb-10 sm:pt-16 sm:pb-14 border-b border-[#E2E8F0]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl space-y-3 sm:space-y-4">
              <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B]">
                Commercial Inquiries
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0B2149] leading-tight">
                Contact Our Commercial Sales Team
              </h1>
              <p className="text-sm sm:text-base md:text-lg text-[#475569] leading-relaxed">
                Connect directly with Haire Trading PLC for bulk ingredient pricing, custom wholesale carton orders, specification sheets, and supply agreements in Ethiopia.
              </p>
            </div>
          </div>
        </section>

        {/* Form and Contact Details Grid */}
        <section className="pt-8 sm:pt-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
            {/* Left Column: Interactive Contact Form */}
            <div className="lg:col-span-7">
              <div className="mb-6 space-y-1">
                <h2 className="font-serif text-2xl font-bold text-[#0B2149]">
                  Submit Business Inquiry
                </h2>
                <p className="text-xs sm:text-sm text-[#475569]">
                  Please complete the details below. All inquiries are reviewed by our commercial sales desk.
                </p>
              </div>

              <React.Suspense fallback={<div className="p-8 text-center text-sm text-[#64748B]">Loading inquiry form...</div>}>
                <ContactForm products={productOptions} />
              </React.Suspense>
            </div>

            {/* Right Column: Direct Contact Details & Commercial Guidance */}
            <div className="lg:col-span-5 space-y-6 sm:space-y-8">
              {/* Direct Channels Card */}
              <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-8 space-y-5 sm:space-y-6 shadow-xs">
                <h3 className="font-serif text-lg sm:text-xl font-bold text-[#0B2149] border-b border-[#E2E8F0] pb-3">
                  Direct Office Channels
                </h3>

                <div className="space-y-4 text-xs sm:text-sm">
                  <div className="group flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#FFF4E0] border border-[#FBB040]/40 flex items-center justify-center shrink-0">
                      <PhoneIcon className="w-4 h-4 text-[#D94E1B]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2149]">Phone Line</p>
                      <div className="flex flex-wrap gap-x-3 gap-y-1 mt-0.5">
                        {phoneNumbers.map((num) => (
                          <a
                            key={num}
                            href={formatTelHref(num)}
                            className="text-[#0B2149] hover:text-[#D94E1B] underline decoration-[#CBD5E1] hover:decoration-[#D94E1B] transition-colors font-medium py-0.5"
                          >
                            {num}
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="group flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF4FF] border border-[#CBD5E1] flex items-center justify-center shrink-0">
                      <MailIcon className="w-4 h-4 text-[#2563EB]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2149]">Commercial Email</p>
                      {confirmedEmail ? (
                        <a
                          href={`mailto:${confirmedEmail}`}
                          className="text-[#2563EB] hover:text-[#0B2149] underline break-all sm:break-words transition-colors"
                        >
                          {confirmedEmail}
                        </a>
                      ) : (
                        <p className="text-[#475569] break-all sm:break-words">{settings.email}</p>
                      )}
                    </div>
                  </div>

                  <div className="group flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#FFF4E0] border border-[#FBB040]/40 flex items-center justify-center shrink-0">
                      <MapPinIcon className="w-4 h-4 text-[#D94E1B]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2149]">Facility Location</p>
                      <p className="text-[#475569] break-words">{settings.address}</p>
                    </div>
                  </div>

                  <div className="group flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#EEF4FF] border border-[#CBD5E1] flex items-center justify-center shrink-0">
                      <ClockIcon className="w-4 h-4 text-[#2563EB]" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-[#0B2149]">Operating Hours</p>
                      <p className="text-[#475569] break-words">{settings.businessHours}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Wholesale Inquiry Guidance */}
              <div className="bg-[#0B2149] text-[#F8FAFC] rounded-2xl p-5 sm:p-8 space-y-4 shadow-sm">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FBB040]">
                  Ordering Information
                </span>
                <h3 className="font-serif text-xl font-bold text-[#F8FAFC]">
                  Wholesale &amp; Bakery Orders
                </h3>
                <ul className="text-xs text-[#CBD5E1] space-y-2.5">
                  <li className="group flex items-start gap-2">
                    <CheckCircleIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                    <span><strong>SUM Mandazy Baking Powder:</strong> Confirmed in 15 g Special sachets, 100 g boxes, and 500 g boxes.</span>
                  </li>
                  <li className="group flex items-start gap-2">
                    <CheckCircleIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                    <span><strong>Bakery Yeast &amp; Improver:</strong> Sun-Instant Dry Yeast (10 g sachets) &amp; SUNMIX Bread Improver (500 g packs).</span>
                  </li>
                  <li className="group flex items-start gap-2">
                    <CheckCircleIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5 icon-emblem" />
                    <span><strong>Corn Starch &amp; Baking Soda:</strong> SUM 100% Pure Corn Starch (400 g box) &amp; Sum Bicarbonate Baking Soda.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

