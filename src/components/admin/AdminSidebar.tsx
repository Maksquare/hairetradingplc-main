'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useSiteLogo } from '@/components/providers/SiteBrandProvider';
import {
  DashboardIcon,
  PackageIcon,
  InboxTrayIcon,
  SettingsGearIcon,
  HardDrivesIcon,
  AuditClockIcon,
  ImageAddIcon,
  SignOutIcon,
  ExternalLinkIcon,
  MenuListIcon,
  CloseIcon,
} from '@/components/icons/AppIcons';

interface AdminSidebarProps {
  admin: {
    fullName: string;
    email: string;
    role: string;
  };
}

export function AdminSidebar({ admin }: AdminSidebarProps) {
  const { logoUrl, logoAlt } = useSiteLogo();
  const pathname = usePathname();
  const router = useRouter();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const navLinks = [
    { label: 'Overview', href: '/admin', icon: DashboardIcon },
    { label: 'Products & Packaging', href: '/admin/products', icon: PackageIcon },
    { label: 'Section Images', href: '/admin/sections', icon: ImageAddIcon },
    { label: 'Customer Inquiries', href: '/admin/inquiries', icon: InboxTrayIcon },
    { label: 'cPanel Uploads & Files', href: '/admin/assets', icon: HardDrivesIcon },
    { label: 'Website Settings', href: '/admin/settings', icon: SettingsGearIcon },
    { label: 'System Audit Logs', href: '/admin/audit', icon: AuditClockIcon },
  ];

  const handleSignOut = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push('/admin/login');
      router.refresh();
    } catch {
      router.push('/admin/login');
    }
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        type="button"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed bottom-5 right-5 z-50 p-3 bg-[#0B2149] text-[#FBB040] rounded-full shadow-lg active:scale-95 transition-transform"
        aria-label="Toggle navigation drawer"
      >
        {isMobileOpen ? <CloseIcon className="w-5 h-5" /> : <MenuListIcon className="w-5 h-5" />}
      </button>

      {/* Backdrop for mobile */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-[#071633]/40 z-40 lg:hidden"
          aria-hidden="true"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-[#0B2149] text-[#F8FAFC] flex flex-col justify-between transition-transform duration-300 ease-in-out border-r border-[#1E468A] shadow-xl lg:shadow-none ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col flex-1">
          {/* Header Brand */}
          <div className="h-16 px-5 border-b border-[#1E468A] flex items-center justify-between">
            <Link href="/admin" className="flex items-center gap-2.5">
              <div className="bg-white rounded-lg px-2 py-1 shadow-xs shrink-0">
                <div className="relative h-7 w-10">
                  <Image
                    src={logoUrl}
                    alt={logoAlt}
                    fill
                    sizes="40px"
                    className="object-contain"
                  />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-serif text-base font-bold tracking-tight text-[#F8FAFC]">
                  HAIRE <span className="font-sans text-xs text-[#FBB040] font-semibold">ADMIN</span>
                </span>
                <span className="text-[9px] uppercase tracking-wider text-[#CBD5E1]/70">
                  Trading PLC
                </span>
              </div>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5 flex-1" aria-label="Admin Navigation">
            {navLinks.map((item) => {
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-[#FBB040] text-[#0B2149]'
                      : 'text-[#CBD5E1] hover:bg-[#14356B] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Quick External Link to Live Site */}
          <div className="px-4 py-2">
            <Link
              href="/"
              target="_blank"
              className="group flex items-center justify-between px-3.5 py-2 rounded-lg text-xs font-medium text-[#75ABFF] bg-[#071633] hover:bg-[#14356B] transition-colors border border-[#1E468A]"
            >
              <span className="flex items-center gap-2">
                <ExternalLinkIcon className="w-3.5 h-3.5" />
                <span>View Live Site</span>
              </span>
              <span className="text-[10px] opacity-75">↗</span>
            </Link>
          </div>
        </div>

        {/* Footer / User Profile & Sign Out */}
        <div className="p-4 border-t border-[#1E468A] space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex flex-col truncate pr-2">
              <span className="text-xs font-bold text-[#F8FAFC] truncate">
                {admin.fullName}
              </span>
              <span className="text-[10px] text-[#FBB040] uppercase tracking-wider font-semibold">
                {admin.role}
              </span>
            </div>
            <button
              type="button"
              onClick={handleSignOut}
              className="p-1.5 rounded-md text-[#CBD5E1] hover:text-red-400 hover:bg-[#14356B] active:scale-95 transition-all cursor-pointer"
              title="Sign Out of Admin Portal"
            >
              <SignOutIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

