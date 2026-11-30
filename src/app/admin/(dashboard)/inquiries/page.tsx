import React from 'react';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';
import { InquiriesClient, InquiryRecord } from './InquiriesClient';

export default async function AdminInquiriesPage() {
  const rawInquiries = isSupabaseConfigured
    ? (
        await supabaseAdmin
          .from('inquiries')
          .select('*, inquiry_notes(*)')
          .order('created_at', { ascending: false })
      ).data
    : [];

  const inquiries: InquiryRecord[] = (rawInquiries || []).map((i) => ({
    id: i.id,
    full_name: i.full_name,
    company: i.company,
    email: i.email,
    phone: i.phone,
    inquiry_type: i.inquiry_type,
    product_name: i.product_name,
    message: i.message,
    status: i.status as InquiryRecord['status'],
    created_at: i.created_at,
    inquiry_notes: i.inquiry_notes || [],
  }));

  return <InquiriesClient initialInquiries={inquiries} />;
}

