import React from 'react';
import Link from 'next/link';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';
import { getPublishedProducts } from '@/lib/services/products';
import {
  PackageIcon,
  InboxTrayIcon,
  HardDrivesIcon,
  ArrowRightIcon,
  ScalesIcon,
} from '@/components/icons/AppIcons';

export default async function AdminDashboardPage() {
  // Query real data from Supabase PostgreSQL when configured
  const [products, inquiriesRes, auditRes] = await Promise.all([
    getPublishedProducts(),
    isSupabaseConfigured
      ? supabaseAdmin
          .from('inquiries')
          .select('id, full_name, company, email, inquiry_type, product_name, status, created_at')
          .order('created_at', { ascending: false })
          .limit(6)
      : Promise.resolve({ data: [] }),
    isSupabaseConfigured
      ? supabaseAdmin
          .from('audit_logs')
          .select('id, action, entity_type, user_name, created_at, details')
          .order('created_at', { ascending: false })
          .limit(5)
      : Promise.resolve({ data: [] }),
  ]);

  const inquiries = inquiriesRes.data || [];
  const auditLogs = auditRes.data || [];

  const newInquiriesCount = inquiries.filter((i) => i.status === 'NEW').length;

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
            System Overview &amp; Management
          </h1>
          <p className="text-xs sm:text-sm text-[#475569]">
            Haire Trading PLC • Supabase PostgreSQL Database &amp; cPanel Storage Hub
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/products"
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2149] text-[#F8FAFC] text-xs font-semibold hover:bg-[#14356B] active:scale-[0.985] transition-all"
          >
            <PackageIcon className="w-4 h-4 text-[#FBB040]" />
            <span>Manage Products</span>
          </Link>
          <Link
            href="/admin/inquiries"
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FBB040] text-[#0B2149] text-xs font-bold hover:bg-[#F59E0B] active:scale-[0.985] transition-all"
          >
            <InboxTrayIcon className="w-4 h-4" />
            <span>Review Inquiries</span>
          </Link>
        </div>
      </div>

      {/* Real Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Core Products */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-xl p-5 shadow-2xs space-y-3 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
              Active Products
            </span>
            <PackageIcon className="w-5 h-5 text-[#D94E1B]" />
          </div>
          <div className="text-3xl font-serif font-bold text-[#0B2149]">
            {products.length}
          </div>
          <p className="text-xs text-[#475569]">
            Baking Powder, Baking Soda, Yeast, Bread Improver, Corn Starch
          </p>
        </div>

        {/* Card 2: Customer Inquiries */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-xl p-5 shadow-2xs space-y-3 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
              Total Inquiries
            </span>
            <InboxTrayIcon className="w-5 h-5 text-[#2563EB]" />
          </div>
          <div className="text-3xl font-serif font-bold text-[#0B2149]">
            {inquiries.length}
          </div>
          <p className="text-xs text-[#475569]">
            {newInquiriesCount} new pending action
          </p>
        </div>

        {/* Card 3: Confirmed Packaging */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-xl p-5 shadow-2xs space-y-3 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
              Packaging Formats
            </span>
            <ScalesIcon className="w-5 h-5 text-[#D94E1B]" />
          </div>
          <div className="text-3xl font-serif font-bold text-[#0B2149]">
            Confirmed
          </div>
          <p className="text-xs text-[#475569]">
            15g Special, 100g &amp; 500g Baking Powder; 10g Yeast; 400g &amp; 500g Packs
          </p>
        </div>

        {/* Card 4: Storage Mode */}
        <div className="group bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-xl p-5 shadow-2xs space-y-3 transition-all hover:-translate-y-0.5">
          <div className="flex items-center justify-between text-[#64748B]">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
              File Storage
            </span>
            <HardDrivesIcon className="w-5 h-5 text-[#2563EB]" />
          </div>
          <div className="text-3xl font-serif font-bold text-[#0B2149]">
            cPanel Disk
          </div>
          <p className="text-xs text-[#475569]">
            Zero cloud storage lock-in
          </p>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (8 cols): Recent Inquiries Table */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl shadow-2xs overflow-hidden">
          <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#0B2149]">
                Recent Commercial Inquiries
              </h2>
              <p className="text-xs text-[#64748B]">
                Wholesale quotes and product technical inquiries
              </p>
            </div>
            <Link
              href="/admin/inquiries"
              className="group text-xs font-semibold text-[#D94E1B] hover:text-[#0B2149] flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F8FAFC] text-[#0B2149] font-bold border-b border-[#E2E8F0] uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-5">Client / Bakery</th>
                  <th className="py-3 px-4">Product Interest</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#475569]">
                {inquiries.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#64748B]">
                      No inquiries received yet.
                    </td>
                  </tr>
                ) : (
                  inquiries.map((inq) => {
                    const statusColors: Record<string, string> = {
                      NEW: 'bg-blue-50 text-blue-700 border-blue-200',
                      IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
                      RESPONDED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                      CLOSED: 'bg-gray-100 text-gray-600 border-gray-200',
                    };

                    return (
                      <tr key={inq.id} className="hover:bg-[#EEF4FF]/40 transition-colors">
                        <td className="py-3.5 px-5">
                          <p className="font-bold text-[#0B2149]">{inq.full_name}</p>
                          <p className="text-[11px] text-[#64748B]">{inq.company || inq.email}</p>
                        </td>
                        <td className="py-3.5 px-4 font-medium text-[#0B2149]">
                          {inq.product_name || 'General Inquiry'}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="text-[10px] font-medium uppercase tracking-wider">
                            {inq.inquiry_type.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold border ${
                              statusColors[inq.status] || 'bg-gray-50 text-gray-600'
                            }`}
                          >
                            {inq.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">
                          {new Date(inq.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column (4 cols): Audit Trail / Quick Actions */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-2xs space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#0B2149] border-b border-[#E2E8F0] pb-3">
              Administrative Quick Actions
            </h3>
            <div className="space-y-2">
              <Link
                href="/admin/products"
                className="group flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EEF4FF]/60 transition-colors text-xs font-semibold text-[#0B2149]"
              >
                <span>Edit Baking Powder Packaging</span>
                <ArrowRightIcon className="w-4 h-4 text-[#D94E1B]" />
              </Link>
              <Link
                href="/admin/sections"
                className="group flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EEF4FF]/60 transition-colors text-xs font-semibold text-[#0B2149]"
              >
                <span>Upload Website Section Images</span>
                <ArrowRightIcon className="w-4 h-4 text-[#D94E1B]" />
              </Link>
              <Link
                href="/admin/assets"
                className="group flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EEF4FF]/60 transition-colors text-xs font-semibold text-[#0B2149]"
              >
                <span>Upload Product Images to cPanel</span>
                <ArrowRightIcon className="w-4 h-4 text-[#D94E1B]" />
              </Link>
              <Link
                href="/admin/settings"
                className="group flex items-center justify-between p-3 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-[#EEF4FF]/60 transition-colors text-xs font-semibold text-[#0B2149]"
              >
                <span>Update Contact Phone &amp; Email</span>
                <ArrowRightIcon className="w-4 h-4 text-[#D94E1B]" />
              </Link>
            </div>
          </div>

          {/* Audit Logs Quick View */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 shadow-2xs space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#0B2149] border-b border-[#E2E8F0] pb-3">
              Recent Activity Trail
            </h3>
            <div className="space-y-3">
              {auditLogs.length === 0 ? (
                <p className="text-xs text-[#64748B]">No recent administrative actions.</p>
              ) : (
                auditLogs.map((log) => (
                  <div key={log.id} className="text-xs space-y-0.5 border-b border-[#E2E8F0]/70 pb-2.5 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0B2149]">{log.action}</span>
                      <span className="text-[10px] text-[#64748B]">
                        {new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#475569] truncate">{log.details}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

