import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { ArrowRightIcon } from '@/components/icons/AppIcons';

export const metadata: Metadata = {
  title: 'Terms of Commercial Supply | Haire Trading PLC',
  description: 'Terms and commercial supply conditions for food ingredients from Haire Trading PLC.',
};

export default function TermsPage() {
  return (
    <>
      <Navbar />

      <main id="main-content" className="flex-1 bg-[#F8FAFC] py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-2 border-b border-[#E2E8F0] pb-6">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#D94E1B]">
              Commercial Terms
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0B2149]">
              Terms of Commercial Supply
            </h1>
            <p className="text-xs text-[#64748B]">
              Standard B2B Terms • Subject to final commercial contract agreement
            </p>
          </div>

          <div className="prose prose-slate max-w-none text-sm text-[#475569] space-y-6 leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">1. Commercial Scope</h2>
              <p>
                Haire Trading PLC manufactures and supplies baking ingredients including SUM Mandazy Baking Powder, Sum Bicarbonate Baking Soda, Sun-Instant Baker&apos;s Dry Yeast, SUNMIX Bread Improver, and SUM Corn Starch to business clients and distributors in Ethiopia. Website information does not constitute a binding financial offer until formalized through a written proforma quotation or sales agreement.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">2. Product Packaging &amp; Integrity</h2>
              <p>
                Confirmed packaged goods—including SUM Mandazy Baking Powder (15 g Special sachets, 100 g boxes, and 500 g boxes), Sun-Instant Dry Yeast (10 g sachets), SUNMIX Bread Improver (500 g pouches), and SUM Corn Starch (400 g boxes)—are sealed under protective conditions. Recipients must inspect packaging upon physical handover.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">3. Storage Requirements</h2>
              <p>
                Food-grade chemical leaveners and active yeasts must be stored in cool, dry warehouse facilities away from humidity and direct sunlight to guarantee stated active shelf life.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">4. Inquiries &amp; Quotations</h2>
              <p>
                Quoted volume pricing tiers, carton minimum order quantities (MOQ), and delivery schedules are confirmed by our sales department based on current inventory and dispatch logistics.
              </p>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B2149] hover:text-[#D94E1B] transition-colors"
              >
                <span>Request Commercial Terms &amp; Quotation</span>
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

