import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ArrowRightIcon } from '@/components/icons/AppIcons';

export const metadata: Metadata = {
  title: 'Privacy Policy | Haire Trading PLC',
  description: 'Privacy policy and commercial inquiry data handling practices of Haire Trading PLC.',
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="flex-1 bg-[#F8FAFC] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 border-b border-[#E2E8F0] pb-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B]">
              Legal &amp; Data Governance
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2149]">
              Commercial Privacy Policy
            </h1>
            <p className="text-xs text-[#64748B]">
              Last updated: November 2026 • Marked for company legal confirmation prior to production launch
            </p>
          </div>

          <div className="prose prose-slate max-w-none text-sm text-[#475569] space-y-6 leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">1. Introduction</h2>
              <p>
                Haire Trading PLC (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) respects the privacy of business representatives, bakery partners, and website visitors. This Privacy Policy details how we collect, store, and utilize commercial inquiry data submitted through our corporate website.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">2. Information We Collect</h2>
              <p>
                When you submit a business inquiry or request a product quotation, we collect:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Your full name and professional title</li>
                <li>Your company, bakery, or organization name</li>
                <li>Your business email address and telephone contact number</li>
                <li>Specific product requirements (e.g., Baking Powder, Baking Soda, Yeast, Corn Starch) and delivery parameters</li>
                <li>Technical logs including timestamp and IP address for rate-limiting and abuse prevention</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">3. Purpose of Processing</h2>
              <p>
                Data submitted via our website is processed strictly for:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Fulfilling commercial price tier requests and technical inquiries</li>
                <li>Arranging wholesale deliveries, transport carton logistics, and payment terms</li>
                <li>Protecting our inquiry channels against automated spam and unauthorized intrusions</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">4. Data Confidentiality &amp; Security</h2>
              <p>
                We do not sell, rent, or trade your commercial data with third-party advertisers. All records are securely stored within our Supabase database architecture and accessed exclusively by authorized Haire Trading PLC personnel.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">5. Contact Us</h2>
              <p>
                For questions regarding your company&apos;s data or to request record removal, please reach our administrative desk via our online inquiry portal.
              </p>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2149] hover:text-[#D94E1B] transition-colors"
              >
                <span>Submit an Inquiry / Contact Us</span>
                <ArrowRightIcon className="w-4 h-4 text-[#D94E1B]" />
              </Link>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

