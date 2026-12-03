'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowUpRightIcon,
  ShieldCheckIcon,
  MailIcon,
  PhoneIcon,
  MapPinIcon,
  ClockIcon,
} from '@/components/icons/AppIcons';
import { useSiteLogo } from '@/components/providers/SiteBrandProvider';

const emptySubscribe = () => () => {};

export function Footer() {
  const { whiteLogoUrl, logoAlt } = useSiteLogo();
  const currentYear = useSyncExternalStore(
    emptySubscribe,
    () => new Date().getFullYear(),
    () => 2026
  );

  return (
    <footer className="bg-[#0B2149] text-[#F8FAFC] pt-12 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:pt-16 sm:pb-12 border-t border-[#1E468A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 lg:gap-8 mb-10 sm:mb-16">
          {/* Col 1: Brand & Identity */}
          <div className="sm:col-span-2 lg:col-span-2 space-y-4">
            <Link
              href="/"
              className="inline-flex items-center gap-4 group rounded-lg focus-visible:outline-2 focus-visible:outline-[#FBB040]"
              aria-label="Haire Trading PLC Homepage"
            >
              <div className="relative h-14 w-[78px] sm:h-16 sm:w-[90px] shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]">
                <Image
                  src={whiteLogoUrl}
                  alt={logoAlt}
                  fill
                  sizes="(max-width: 640px) 78px, 90px"
                  className="object-contain drop-shadow-[0_4px_14px_rgba(3,10,28,0.55)]"
                />
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-[#F8FAFC] group-hover:text-[#FBB040] transition-colors">
                  HAIRE <span className="font-sans font-semibold text-[#FBB040] text-base sm:text-lg">TRADING PLC</span>
                </span>
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-[#CBD5E1]/85">
                  Food Ingredients • Made in Ethiopia
                </span>
              </div>
            </Link>

            <p className="text-sm text-[#CBD5E1] leading-relaxed max-w-sm">
              Ethiopian food-ingredient manufacturer and packer (ሀይሬ ትሬዲንግ ኃ/የተ/የግ/ማ) based in Addis Ababa, supplying bakeries, distributors, and retail shelves nationwide.
            </p>

            <div className="pt-2 flex items-center gap-2 text-xs text-[#FBB040] group">
              <ShieldCheckIcon className="w-4 h-4 shrink-0" />
              <span>Alcohol-Free • No Animal Derivatives • Protective Packaging</span>
            </div>
          </div>

          {/* Col 2: Core Products */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FBB040] mb-4">
              Our Products
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <Link
                  href="/products/baking-powder-15g"
                  className="hover:text-white transition-colors flex items-center justify-between group"
                >
                  <span>SUM Mandazy Baking Powder</span>
                  <span className="text-[10px] text-[#75ABFF] opacity-85 group-hover:opacity-100 shrink-0 ml-2">15g Special • 100g/500g</span>
                </Link>
              </li>
              <li>
                <Link href="/products/baking-soda" className="hover:text-white transition-colors">
                  Sum Bicarbonate Baking Soda
                </Link>
              </li>
              <li>
                <Link
                  href="/products/yeast"
                  className="hover:text-white transition-colors flex items-center justify-between group"
                >
                  <span>Sun-Instant Dry Yeast</span>
                  <span className="text-[10px] text-[#75ABFF] opacity-85 group-hover:opacity-100 shrink-0 ml-2">10g</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/products/bread-improver"
                  className="hover:text-white transition-colors flex items-center justify-between group"
                >
                  <span>SUNMIX Bread Improver</span>
                  <span className="text-[10px] text-[#75ABFF] opacity-85 group-hover:opacity-100 shrink-0 ml-2">500g</span>
                </Link>
              </li>
              <li>
                <Link
                  href="/products/corn-starch"
                  className="hover:text-white transition-colors flex items-center justify-between group"
                >
                  <span>SUM Corn Starch</span>
                  <span className="text-[10px] text-[#75ABFF] opacity-85 group-hover:opacity-100 shrink-0 ml-2">400g</span>
                </Link>
              </li>
              <li className="pt-2">
                <Link
                  href="/products"
                  className="group text-xs font-semibold text-[#FBB040] hover:underline flex items-center gap-1"
                >
                  <span>View Full Product Catalog</span>
                  <ArrowUpRightIcon className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FBB040] mb-4">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white transition-colors">
                  About Haire Trading
                </Link>
              </li>
              <li>
                <Link href="/about#quality" className="hover:text-white transition-colors">
                  Quality &amp; Sourcing Approach
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white transition-colors">
                  Business Inquiries &amp; Orders
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Commercial Terms
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Operations & Contact */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-[#FBB040] mb-4">
              Headquarters &amp; Contact
            </h3>
            <div className="space-y-3 text-xs text-[#CBD5E1]">
              <div className="group flex items-start gap-2.5">
                <MapPinIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5" />
                <span>Addis Ababa, Ethiopia<br />[Street address pending confirmation]</span>
              </div>
              <div className="group flex items-start gap-2.5">
                <PhoneIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-1" />
                <span className="space-y-1">
                  <a href="tel:+251930126969" className="hover:text-white transition-colors block py-0.5">+251 930 12 69 69</a>
                  <a href="tel:+251930336969" className="hover:text-white transition-colors block py-0.5">+251 930 33 69 69</a>
                </span>
              </div>
              <div className="group flex items-start gap-2.5">
                <MailIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5" />
                <span className="break-words">inquiries@hairetrading.com<br />[Company to confirm]</span>
              </div>
              <div className="group flex items-start gap-2.5">
                <ClockIcon className="w-4 h-4 text-[#FBB040] shrink-0 mt-0.5" />
                <span>Mon – Fri: 8:30 AM – 5:30 PM (EAT)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Sub-footer */}
        <div className="pt-6 sm:pt-8 border-t border-[#1E468A] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#CBD5E1]/80 text-center sm:text-left">
          <p>© {currentYear} Haire Trading PLC. All rights reserved. Made &amp; packed in Ethiopia.</p>
          <div className="flex flex-wrap items-center justify-center sm:justify-end gap-x-6 gap-y-2">
            <Link href="/privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              Terms of Supply
            </Link>
            <Link
              href="/admin/login"
              className="text-[#FBB040] hover:text-white transition-colors font-medium flex items-center gap-1"
            >
              <span>Staff Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
