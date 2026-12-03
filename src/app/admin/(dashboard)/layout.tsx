import React from 'react';
import { redirect } from 'next/navigation';
import { getAuthenticatedAdmin } from '@/lib/supabase/auth-guard';
import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await getAuthenticatedAdmin();

  // Only bypass login in local development when Supabase credentials are not yet configured
  const allowLocalPreviewFallback =
    !isSupabaseConfigured && process.env.NODE_ENV === 'development';

  if (!admin && !allowLocalPreviewFallback) {
    redirect('/admin/login');
  }

  const currentAdmin = admin || {
    id: 'dev-admin-id',
    email: 'admin@hairetrading.com',
    fullName: 'Local Developer Admin',
    role: 'ADMIN',
  };

  return (
    <div className="min-h-screen bg-[#F1F5F9] flex">
      {/* Sidebar Component */}
      <AdminSidebar admin={currentAdmin} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="bg-white border-b border-[#E2E8F0] h-16 px-4 sm:px-8 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-xs font-bold uppercase tracking-wider text-[#D94E1B] shrink-0">
              Management Platform
            </span>
            <span className="hidden sm:inline text-xs text-[#64748B]">•</span>
            <span className="hidden sm:inline text-xs font-semibold text-[#0B2149] truncate">
              cPanel Storage &amp; Supabase Database
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-[#0B2149]">
                {currentAdmin.fullName}
              </span>
              <span className="text-[10px] text-[#64748B]">
                {currentAdmin.email}
              </span>
            </div>
            <div className="w-8 h-8 rounded-full bg-[#0B2149] text-[#FBB040] font-bold text-xs flex items-center justify-center">
              {currentAdmin.fullName.slice(0, 1)}
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 md:p-8 pb-20 lg:pb-8 flex-1 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
