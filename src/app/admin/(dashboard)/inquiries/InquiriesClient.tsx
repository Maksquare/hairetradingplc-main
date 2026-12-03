'use client';

import React, { useState } from 'react';
import {
  SearchGlassIcon,
  SendPlaneIcon,
  ChatNotesIcon,
  CloseIcon,
  SpinnerIcon,
} from '@/components/icons/AppIcons';

export interface InquiryRecord {
  id: string;
  full_name: string;
  company?: string | null;
  email: string;
  phone?: string | null;
  inquiry_type: string;
  product_name?: string | null;
  message: string;
  status: 'NEW' | 'IN_PROGRESS' | 'RESPONDED' | 'CLOSED' | 'SPAM';
  created_at: string;
  inquiry_notes?: Array<{ id: string; author_name: string; content: string; created_at: string }>;
}

interface InquiriesClientProps {
  initialInquiries: InquiryRecord[];
}

export function InquiriesClient({ initialInquiries }: InquiriesClientProps) {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>(initialInquiries);
  const [activeStatus, setActiveStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [noteContent, setNoteContent] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isAddingNote, setIsAddingNote] = useState(false);

  // Status badge colors
  const statusColors: Record<string, string> = {
    NEW: 'bg-blue-50 text-blue-700 border-blue-200',
    IN_PROGRESS: 'bg-amber-50 text-amber-700 border-amber-200',
    RESPONDED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    CLOSED: 'bg-gray-100 text-gray-600 border-gray-200',
    SPAM: 'bg-red-50 text-red-600 border-red-200',
  };

  const filteredInquiries = inquiries.filter((inq) => {
    const matchesStatus = activeStatus === 'ALL' || inq.status === activeStatus;
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      inq.full_name.toLowerCase().includes(q) ||
      (inq.company && inq.company.toLowerCase().includes(q)) ||
      inq.email.toLowerCase().includes(q) ||
      (inq.product_name && inq.product_name.toLowerCase().includes(q));

    return matchesStatus && matchesQuery;
  });

  const handleUpdateStatus = async (newStatus: string) => {
    if (!selectedInquiry) return;
    setIsUpdatingStatus(true);

    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedInquiry.id, status: newStatus }),
      });

      if (!res.ok) throw new Error('Status update failed');

      setInquiries((prev) =>
        prev.map((i) =>
          i.id === selectedInquiry.id
            ? { ...i, status: newStatus as InquiryRecord['status'] }
            : i
        )
      );

      setSelectedInquiry((prev) => (prev ? { ...prev, status: newStatus as InquiryRecord['status'] } : null));
    } catch {
      alert('Failed to update inquiry status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry || !noteContent.trim()) return;

    setIsAddingNote(true);

    try {
      const res = await fetch('/api/admin/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ inquiryId: selectedInquiry.id, content: noteContent.trim() }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const newNote = data.note;

      setInquiries((prev) =>
        prev.map((i) =>
          i.id === selectedInquiry.id
            ? {
                ...i,
                inquiry_notes: [...(i.inquiry_notes || []), newNote],
              }
            : i
        )
      );

      setSelectedInquiry((prev) =>
        prev
          ? {
              ...prev,
              inquiry_notes: [...(prev.inquiry_notes || []), newNote],
            }
          : null
      );

      setNoteContent('');
    } catch {
      alert('Failed to add internal note');
    } finally {
      setIsAddingNote(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
          Customer Inquiries &amp; Quotation Requests
        </h1>
        <p className="text-xs sm:text-sm text-[#475569]">
          Real-time inquiries stored in Supabase PostgreSQL database. Filter, review requirements, and log commercial follow-ups.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 shadow-2xs">
        {/* Status Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', 'NEW', 'IN_PROGRESS', 'RESPONDED', 'CLOSED'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setActiveStatus(st)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeStatus === st
                  ? 'bg-[#0B2149] text-[#FBB040]'
                  : 'bg-[#F8FAFC] text-[#475569] hover:text-[#0B2149] hover:bg-[#EEF4FF]'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search name, company, product..."
            className="w-full pl-9 pr-4 py-1.5 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A] focus:bg-white focus:border-[#2563EB]"
          />
          <SearchGlassIcon className="w-3.5 h-3.5 text-[#64748B] absolute left-3 top-2.5" />
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#0B2149] font-bold border-b border-[#E2E8F0] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-5">Client / Bakery</th>
                <th className="py-3 px-4">Product Interest</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[#475569]">
              {filteredInquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#64748B]">
                    No inquiries match the selected criteria.
                  </td>
                </tr>
              ) : (
                filteredInquiries.map((inq) => (
                  <tr
                    key={inq.id}
                    onClick={() => setSelectedInquiry(inq)}
                    className="hover:bg-[#EEF4FF]/50 transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-bold text-[#0B2149]">{inq.full_name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {inq.company || inq.email}
                      </p>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-[#0B2149]">
                      {inq.product_name || 'General Inquiry'}
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="text-[10px] uppercase tracking-wider">
                        {inq.inquiry_type.replace('_', ' ')}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold border ${
                          statusColors[inq.status] || 'bg-gray-50 text-gray-600'
                        }`}
                      >
                        {inq.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-[#64748B] whitespace-nowrap">
                      {new Date(inq.created_at).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedInquiry(inq);
                        }}
                        className="px-3 py-1 rounded bg-[#F8FAFC] border border-[#CBD5E1] hover:bg-[#0B2149] hover:text-[#F8FAFC] transition-colors text-[11px] font-semibold"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inquiry Detail & Internal Notes Drawer */}
      {selectedInquiry && (
        <div className="fixed inset-0 z-50 bg-[#071633]/40 backdrop-blur-2xs flex justify-end">
          <div className="animate-drawer-in w-full max-w-xl bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
            {/* Drawer Header */}
            <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#D94E1B]">
                  Inquiry Details
                </span>
                <h3 className="font-serif text-xl font-bold text-[#0B2149]">
                  {selectedInquiry.full_name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedInquiry(null)}
                className="p-2 rounded-lg text-[#64748B] hover:text-[#0B2149] hover:bg-[#EEF4FF] active:scale-95 transition-all cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-6 flex-1">
              {/* Status Update Buttons */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B2149]">
                  Update Status
                </span>
                <div className="flex flex-wrap gap-2">
                  {(['NEW', 'IN_PROGRESS', 'RESPONDED', 'CLOSED'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={isUpdatingStatus}
                      onClick={() => handleUpdateStatus(st)}
                      className={`px-3 py-1.5 rounded text-xs font-semibold border transition-all ${
                        selectedInquiry.status === st
                          ? 'bg-[#0B2149] text-[#FBB040] border-[#0B2149]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#EEF4FF]'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Client Contacts Grid */}
              <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs">
                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold block mb-0.5">
                    Email Address
                  </span>
                  <a
                    href={`mailto:${selectedInquiry.email}`}
                    className="font-semibold text-[#0B2149] hover:underline break-all"
                  >
                    {selectedInquiry.email}
                  </a>
                </div>

                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold block mb-0.5">
                    Telephone
                  </span>
                  <p className="font-semibold text-[#0B2149]">
                    {selectedInquiry.phone || 'Not provided'}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold block mb-0.5">
                    Company / Bakery
                  </span>
                  <p className="font-semibold text-[#0B2149]">
                    {selectedInquiry.company || 'Individual / Non-disclosed'}
                  </p>
                </div>

                <div>
                  <span className="text-[10px] text-[#64748B] uppercase font-bold block mb-0.5">
                    Product Interest
                  </span>
                  <p className="font-bold text-[#D94E1B]">
                    {selectedInquiry.product_name || 'General Inquiry'}
                  </p>
                </div>
              </div>

              {/* Message Text */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#0B2149]">
                  Client Requirements &amp; Message
                </span>
                <div className="p-4 rounded-xl bg-white border border-[#E2E8F0] text-xs sm:text-sm text-[#0F172A] whitespace-pre-wrap leading-relaxed shadow-2xs">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Internal Notes Timeline */}
              <div className="border-t border-[#E2E8F0] pt-6 space-y-4">
                <div className="flex items-center gap-2">
                  <ChatNotesIcon className="w-4 h-4 text-[#D94E1B]" />
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                    Administrative Notes &amp; Audit Trail
                  </h4>
                </div>

                <div className="space-y-3">
                  {(selectedInquiry.inquiry_notes || []).length === 0 ? (
                    <p className="text-xs text-[#64748B] italic">
                      No internal follow-up notes logged for this inquiry yet.
                    </p>
                  ) : (
                    (selectedInquiry.inquiry_notes || []).map((note) => (
                      <div
                        key={note.id}
                        className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] space-y-1 text-xs"
                      >
                        <div className="flex items-center justify-between text-[10px] text-[#64748B]">
                          <span className="font-bold text-[#0B2149]">{note.author_name}</span>
                          <span>{new Date(note.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-[#475569]">{note.content}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Note Form */}
                <form onSubmit={handleAddNote} className="space-y-2 pt-2">
                  <textarea
                    rows={3}
                    required
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder="Record notes on price tiers quoted, phone follow-up results, or dispatch details..."
                    className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A] resize-y"
                  />
                  <button
                    type="submit"
                    disabled={isAddingNote}
                    className="group inline-flex items-center gap-1.5 px-4 py-2 rounded bg-[#0B2149] text-[#F8FAFC] text-xs font-bold hover:bg-[#14356B] active:scale-[0.985] transition-all cursor-pointer"
                  >
                    {isAddingNote ? (
                      <SpinnerIcon className="w-3.5 h-3.5 text-[#FBB040]" />
                    ) : (
                      <SendPlaneIcon className="w-3.5 h-3.5 text-[#FBB040]" />
                    )}
                    <span>Save Internal Note</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

