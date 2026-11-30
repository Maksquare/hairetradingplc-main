import React from 'react';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';

export default async function AdminAuditPage() {
  const rawLogs = isSupabaseConfigured
    ? (
        await supabaseAdmin
          .from('audit_logs')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100)
      ).data
    : [];

  const logs = rawLogs || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
          System Administrative Audit Logs
        </h1>
        <p className="text-xs sm:text-sm text-[#475569]">
          Chronological record of product changes, cPanel file uploads, status updates, and administrative authentication.
        </p>
      </div>

      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <span className="text-xs font-bold text-[#0B2149]">
            Audit Trail ({logs.length} events logged in Supabase)
          </span>
          <span className="text-[10px] text-[#64748B]">
            Automated Server Logging Active
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#0B2149] font-bold border-b border-[#E2E8F0] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-5">Timestamp (UTC)</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">User</th>
                <th className="py-3 px-5">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[#475569]">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#64748B]">
                    No audit records recorded yet.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#EEF4FF]/40 transition-colors">
                    <td className="py-3.5 px-5 font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#0B2149]">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] bg-[#EEF4FF] text-[#0B2149]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#D94E1B]">
                      {log.entity_type}
                    </td>
                    <td className="py-3.5 px-4 text-[#0B2149]">
                      {log.user_name || 'System / Public'}
                    </td>
                    <td className="py-3.5 px-5 text-[#475569] max-w-md truncate" title={log.details || ''}>
                      {log.details || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

