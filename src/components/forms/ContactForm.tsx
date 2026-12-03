'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircleIcon,
  AlertCircleIcon,
  SendPlaneIcon,
  SpinnerIcon,
} from '@/components/icons/AppIcons';

interface ProductOption {
  id: string;
  name: string;
  slug: string;
}

interface ContactFormProps {
  products?: ProductOption[];
  defaultProductSlug?: string;
}

export function ContactForm({ products = [], defaultProductSlug }: ContactFormProps) {
  const searchParams = useSearchParams();
  const initialProductSlug = defaultProductSlug || searchParams.get('product') || '';
  const requestedPack = searchParams.get('pack') || '';

  return (
    <ContactFormInner
      key={`${initialProductSlug}:${requestedPack}`}
      products={products}
      initialProductSlug={initialProductSlug}
      requestedPack={requestedPack}
    />
  );
}

interface ContactFormInnerProps {
  products: ProductOption[];
  initialProductSlug: string;
  requestedPack: string;
}

function ContactFormInner({
  products,
  initialProductSlug,
  requestedPack,
}: ContactFormInnerProps) {
  const matchedProduct = products.find((p) => p.slug === initialProductSlug);
  const initialPackLabel =
    (matchedProduct?.slug === 'baking-powder-15g' || matchedProduct?.slug === 'baking-powder') &&
    requestedPack === '15g'
      ? ' — 15 g Special Edition Sachet (for 500 g flour)'
      : '';

  const [formData, setFormData] = useState({
    fullName: '',
    company: '',
    email: '',
    phone: '',
    inquiryType: 'PRODUCT_INFORMATION',
    productId: matchedProduct?.id || '',
    productName: matchedProduct?.name || '',
    message: matchedProduct
      ? `We would like to request technical specifications, wholesale volume pricing tiers, and delivery terms for ${matchedProduct.name}${initialPackLabel}.`
      : '',
    privacyConsent: false,
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [successReference, setSuccessReference] = useState('');

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    const prod = products.find((p) => p.id === selectedId);
    setFormData((prev) => ({
      ...prev,
      productId: selectedId,
      productName: prod ? prod.name : '',
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.privacyConsent) {
      setErrorMessage('Please consent to commercial inquiry processing to proceed.');
      return;
    }

    setStatus('submitting');
    setErrorMessage('');

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit inquiry. Please try again.');
      }

      setStatus('success');
      setSuccessReference(data.inquiryId ? data.inquiryId.slice(0, 8).toUpperCase() : '');
    } catch (err: unknown) {
      setStatus('error');
      setErrorMessage(err instanceof Error ? err.message : 'An unexpected error occurred.');
    }
  };

  if (status === 'success') {
    return (
      <div className="animate-modal-pop bg-[#EEF4FF]/60 border border-[#2563EB]/30 rounded-xl p-8 md:p-10 text-center shadow-sm">
        <div className="animate-check-pop w-16 h-16 bg-[#0B2149] text-[#FBB040] rounded-full flex items-center justify-center mx-auto mb-6 shadow-md">
          <CheckCircleIcon className="w-8 h-8" />
        </div>
        <h3 className="font-serif text-2xl md:text-3xl font-bold text-[#0B2149] mb-3">
          Inquiry Successfully Submitted
        </h3>
        <p className="text-[#475569] max-w-lg mx-auto text-sm leading-relaxed mb-6">
          Thank you for contacting Haire Trading PLC. Your commercial inquiry has been registered in our system. A commercial representative will review your request and get in touch with you shortly.
        </p>
        {successReference && (
          <div className="inline-block bg-white border border-[#CBD5E1] px-4 py-2 rounded-md text-xs font-mono text-[#0B2149] font-semibold mb-6">
            Inquiry Reference: #{successReference}
          </div>
        )}
        <div>
          <button
            type="button"
            onClick={() => {
              setStatus('idle');
              setFormData({
                fullName: '',
                company: '',
                email: '',
                phone: '',
                inquiryType: 'PRODUCT_INFORMATION',
                productId: '',
                productName: '',
                message: '',
                privacyConsent: false,
              });
            }}
            className="text-xs font-semibold text-[#0B2149] underline hover:text-[#D94E1B] transition-colors"
          >
            Submit Another Inquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E2E8F0] rounded-xl p-5 sm:p-8 md:p-10 shadow-sm space-y-5 sm:space-y-6">
      {status === 'error' && (
        <div className="animate-modal-pop p-4 rounded-md bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-3">
          <AlertCircleIcon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
        {/* Full Name */}
        <div>
          <label htmlFor="fullName" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
            Full Name <span className="text-red-600">*</span>
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            required
            value={formData.fullName}
            onChange={handleChange}
            placeholder="e.g., Dawit Mengistu"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-base sm:text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
          />
        </div>

        {/* Company / Organization */}
        <div>
          <label htmlFor="company" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
            Company / Bakery Name <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
          </label>
          <input
            type="text"
            id="company"
            name="company"
            value={formData.company}
            onChange={handleChange}
            placeholder="e.g., Addis Commercial Bakery"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-base sm:text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
          />
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
            Business Email <span className="text-red-600">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="name@company.com"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-base sm:text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
          />
        </div>

        {/* Phone */}
        <div>
          <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
            Phone Number <span className="text-xs font-normal text-[#64748B]">(Optional)</span>
          </label>
          <input
            type="tel"
            id="phone"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="+251 91 123 4567"
            className="w-full min-h-[44px] px-4 py-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-base sm:text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
          />
        </div>

        {/* Inquiry Type */}
        <div>
          <label htmlFor="inquiryType" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
            Inquiry Category <span className="text-red-600">*</span>
          </label>
          <select
            id="inquiryType"
            name="inquiryType"
            value={formData.inquiryType}
            onChange={handleChange}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-base sm:text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
          >
            <option value="PRODUCT_INFORMATION">Technical Product Information &amp; Specs</option>
            <option value="WHOLESALE_ORDER">Wholesale &amp; Volume Purchase Order</option>
            <option value="DISTRIBUTION">Distribution / Regional Dealership</option>
            <option value="GENERAL">General Business Inquiry</option>
          </select>
        </div>

        {/* Product of Interest */}
        <div>
          <label htmlFor="productId" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
            Primary Product of Interest
          </label>
          <select
            id="productId"
            name="productId"
            value={formData.productId}
            onChange={handleProductChange}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-base sm:text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors"
          >
            <option value="">-- Select Ingredient (Optional) --</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Message */}
      <div>
        <label htmlFor="message" className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-2">
          Message &amp; Requirements <span className="text-red-600">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          value={formData.message}
          onChange={handleChange}
          placeholder="Please describe your volume requirements, delivery frequency, or specific packaging formats (e.g., 15g sachets, 100g/500g boxes, 500g bread improver pouches)..."
          className="w-full px-4 py-3 rounded-md border border-[#CBD5E1] bg-[#F8FAFC] text-base sm:text-sm text-[#0F172A] focus:bg-white focus:border-[#2563EB] transition-colors resize-y"
        />
      </div>

      {/* Privacy Consent Checkbox */}
      <div className="flex items-start gap-3 pt-2">
        <input
          type="checkbox"
          id="privacyConsent"
          name="privacyConsent"
          required
          checked={formData.privacyConsent}
          onChange={handleChange}
          className="w-5 h-5 sm:w-4 sm:h-4 rounded-sm border-[#CBD5E1] text-[#0B2149] focus:ring-[#2563EB] mt-0.5 sm:mt-1 shrink-0 cursor-pointer"
        />
        <label htmlFor="privacyConsent" className="text-xs text-[#475569] leading-relaxed cursor-pointer">
          I agree that Haire Trading PLC may process the details provided solely for responding to this business inquiry and providing official product quotations in accordance with commercial confidentiality standards.
        </label>
      </div>

      {/* Submit Button */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={status === 'submitting'}
          className="group min-h-[48px] w-full sm:w-auto min-w-[200px] inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-md bg-[#0B2149] text-[#F8FAFC] hover:bg-[#14356B] active:scale-[0.985] active:bg-[#071633] transition-all text-sm font-semibold shadow-xs hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {status === 'submitting' ? (
            <>
              <SpinnerIcon className="w-4 h-4 text-[#FBB040]" />
              <span>Transmitting Inquiry...</span>
            </>
          ) : (
            <>
              <SendPlaneIcon className="w-4 h-4 text-[#FBB040]" />
              <span>Submit Commercial Inquiry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}

