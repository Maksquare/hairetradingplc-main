import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Home, Package } from 'lucide-react';

export default function NotFound() {
  return (
    <>
      <Navbar />

      <main className="flex-1 bg-[#F8FAFC] flex items-center justify-center py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-[#EEF4FF] border border-[#2563EB]/30 flex items-center justify-center mx-auto text-[#0B2149]">
            <span className="font-serif text-2xl font-bold">404</span>
          </div>

          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
              Page Not Found
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              The page or ingredient record you are looking for does not exist or has been relocated.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0B2149] text-[#F8FAFC] text-sm font-semibold hover:bg-[#14356B] transition-colors w-full sm:w-auto"
            >
              <Home className="w-4 h-4 text-[#FBB040]" />
              <span>Return Home</span>
            </Link>

            <Link
              href="/products"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md border border-[#CBD5E1] text-[#0B2149] text-sm font-semibold hover:bg-white transition-colors w-full sm:w-auto"
            >
              <Package className="w-4 h-4 text-[#D94E1B]" />
              <span>View Products</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

