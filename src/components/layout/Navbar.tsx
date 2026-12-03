'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { MenuListIcon, CloseIcon, ArrowUpRightIcon } from '@/components/icons/AppIcons';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { useSiteLogo } from '@/components/providers/SiteBrandProvider';

const NAV_ITEMS = [
  { label: 'Home', href: '/' },
  { label: 'Products', href: '/products' },
  { label: 'About', href: '/about' },
  { label: 'Quality & Approach', href: '/about#quality' },
  { label: 'Contact', href: '/contact' },
];

export function Navbar() {
  const { logoUrl, logoAlt } = useSiteLogo();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const isOpen = openPath === pathname;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle Escape key to close mobile drawer
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPath(null);
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <MotionConfig reducedMotion="user">
    <header
      className={`sticky top-0 z-40 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-xs border-b border-[#E2E8F0]'
          : 'bg-white border-b border-[#E2E8F0]/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20 gap-2">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 group focus-visible:outline-2 focus-visible:outline-[#2563EB] rounded-md py-1 min-w-0"
            aria-label="Haire Trading PLC Homepage"
          >
            <div className="relative h-11 w-[62px] sm:h-14 sm:w-[78px] shrink-0 flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.03]">
              <Image
                src={logoUrl}
                alt={logoAlt}
                fill
                sizes="(max-width: 640px) 62px, 78px"
                priority
                className="object-contain"
              />
            </div>
            <div className="flex flex-col border-l border-[#E2E8F0] pl-2.5 sm:pl-3 min-w-0">
              <span className="font-serif text-base sm:text-xl font-bold tracking-tight text-[#0B2149] leading-none truncate">
                HAIRE <span className="font-sans font-semibold text-[#D94E1B] text-xs sm:text-base tracking-wider">TRADING</span>
              </span>
              <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] font-semibold text-[#475569] mt-0.5 sm:mt-1 truncate">
                Food Ingredients PLC
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-2" aria-label="Main Navigation">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.href) && !item.href.includes('#');

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors relative focus-visible:outline-2 focus-visible:outline-[#2563EB] ${
                    isActive
                      ? 'text-[#0B2149] font-semibold'
                      : 'text-[#475569] hover:text-[#0B2149] hover:bg-[#EEF4FF]/70'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="navUnderline"
                      className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-[#2563EB] via-[#F25C2A] to-[#FBB040] rounded-full"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Button */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/contact"
              className="group inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-semibold rounded-md bg-[#0B2149] text-[#F8FAFC] hover:bg-[#14356B] active:scale-[0.985] active:bg-[#071633] transition-all shadow-xs hover:shadow-sm focus-visible:outline-2 focus-visible:outline-[#2563EB]"
            >
              <span>Make an Inquiry</span>
              <ArrowUpRightIcon className="w-4 h-4 text-[#FBB040]" />
            </Link>
          </div>

          {/* Mobile Menu Hamburger */}
          <div className="flex md:hidden shrink-0">
            <button
              type="button"
              onClick={() => setOpenPath(isOpen ? null : pathname)}
              className="min-w-[44px] min-h-[44px] p-2 rounded-md text-[#0B2149] hover:bg-[#EEF4FF] active:scale-95 inline-flex items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-[#2563EB] cursor-pointer"
              aria-label={isOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
              aria-expanded={isOpen}
            >
              <AnimatePresence mode="wait" initial={false}>
                {isOpen ? (
                  <motion.span
                    key="close"
                    initial={{ opacity: 0, rotate: -45, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: 45, scale: 0.85 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex"
                  >
                    <CloseIcon className="w-6 h-6" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu"
                    initial={{ opacity: 0, rotate: 45, scale: 0.85 }}
                    animate={{ opacity: 1, rotate: 0, scale: 1 }}
                    exit={{ opacity: 0, rotate: -45, scale: 0.85 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className="inline-flex"
                  >
                    <MenuListIcon className="w-6 h-6" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpenPath(null)}
              className="fixed inset-0 top-16 md:top-20 bg-[#071633]/40 backdrop-blur-xs z-40 md:hidden"
              aria-hidden="true"
            />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="absolute top-16 md:top-20 left-0 right-0 max-h-[calc(100dvh-4rem)] overflow-y-auto bg-white border-b border-[#E2E8F0] shadow-xl z-50 md:hidden px-4 sm:px-6 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
            >
              <nav className="flex flex-col space-y-1.5" aria-label="Mobile Navigation">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === '/'
                      ? pathname === '/'
                      : pathname.startsWith(item.href) && !item.href.includes('#');

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpenPath(null)}
                      className={`min-h-[44px] flex items-center px-3.5 py-2.5 text-base rounded-md font-medium transition-colors ${
                        isActive
                          ? 'bg-[#EEF4FF] text-[#0B2149] font-semibold'
                          : 'text-[#475569] hover:text-[#0B2149] hover:bg-[#EEF4FF]/60'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="pt-3 mt-1 border-t border-[#E2E8F0] flex flex-col gap-3">
                  <Link
                    href="/contact"
                    onClick={() => setOpenPath(null)}
                    className="group min-h-[48px] flex items-center justify-center gap-2 w-full py-3 px-4 rounded-md bg-[#0B2149] text-[#F8FAFC] font-semibold text-center text-sm shadow-xs active:scale-[0.985] transition-transform"
                  >
                    <span>Submit Business Inquiry</span>
                    <ArrowUpRightIcon className="w-4 h-4 text-[#FBB040]" />
                  </Link>
                </div>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
    </MotionConfig>
  );
}

