'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { SiteSettingsDto } from '@/lib/services/settings';
import {
  SaveDiskIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SpinnerIcon,
  ImageAddIcon,
  ArrowRightIcon,
} from '@/components/icons/AppIcons';

interface SettingsClientProps {
  initialSettings: SiteSettingsDto;
}

export function SettingsClient({ initialSettings }: SettingsClientProps) {
  const [formData, setFormData] = useState<SiteSettingsDto>(initialSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Failed to save settings.');

      setFeedback({
        type: 'success',
        text: 'Website settings saved and synchronized to Supabase PostgreSQL!',
      });
    } catch (err: unknown) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save error occurred',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
          Website Configuration &amp; Contact Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#475569]">
          Update confirmed corporate phone numbers, facility addresses, service regions, and homepage section visibility.
        </p>
      </div>

      <Link
        href="/admin/sections"
        className="group flex items-center justify-between gap-4 p-4 rounded-xl bg-[#EEF4FF] border border-[#BFDBFE] hover:border-[#2563EB] transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#0B2149] text-[#FBB040] flex items-center justify-center shrink-0">
            <ImageAddIcon className="w-4 h-4" />
          </div>
          <div className="text-xs">
            <span className="font-bold text-[#0B2149] block">
              Upload Homepage Packaging Spotlight &amp; Website Section Images
            </span>
            <span className="text-[#475569]">
              Change the Baking Powder (15 g Special / 100 g / 500 g) spotlight photos, site logo, hero backdrop, overview showcase, and page banners.
            </span>
          </div>
        </div>
        <ArrowRightIcon className="w-4 h-4 text-[#D94E1B] shrink-0" />
      </Link>

      {feedback && (
        <div
          className={`animate-modal-pop p-4 rounded-xl text-xs flex items-center gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0 animate-check-pop" />
          ) : (
            <AlertCircleIcon className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Contact & Facility Channels */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="font-serif text-lg font-bold text-[#0B2149]">
              Official Company Contact Details
            </h2>
            <p className="text-xs text-[#64748B]">
              Update placeholders when the company confirms verified phone and address details.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Telephone Number
              </label>
              <input
                type="text"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Official Commercial Email
              </label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Facility / Office Address
              </label>
              <input
                type="text"
                name="address"
                required
                value={formData.address}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Business Hours
              </label>
              <input
                type="text"
                name="businessHours"
                required
                value={formData.businessHours}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Service &amp; Distribution Regions
              </label>
              <input
                type="text"
                name="serviceAreas"
                required
                value={formData.serviceAreas}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Narrative & Sourcing Texts */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-5">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="font-serif text-lg font-bold text-[#0B2149]">
              Homepage Editorial Narrative
            </h2>
            <p className="text-xs text-[#64748B]">
              Refine headlines and quality statements without fabricating claims.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Hero Headline
              </label>
              <input
                type="text"
                name="heroHeadline"
                required
                value={formData.heroHeadline}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Hero Subheadline
              </label>
              <textarea
                name="heroSubheadline"
                rows={3}
                required
                value={formData.heroSubheadline}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A] resize-y"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Quality &amp; Sourcing Philosophy Statement
              </label>
              <textarea
                name="qualityPhilosophy"
                rows={3}
                required
                value={formData.qualityPhilosophy}
                onChange={handleChange}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A] resize-y"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Section Visibility Toggles (Strict conformance to Section 2 & 6) */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-4">
          <div className="border-b border-[#E2E8F0] pb-3">
            <h2 className="font-serif text-lg font-bold text-[#0B2149]">
              Section Visibility Governance
            </h2>
            <p className="text-xs text-[#64748B]">
              Control display of sections until verified company content is provided.
            </p>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer">
              <input
                type="checkbox"
                name="showWhyWorkWithUs"
                checked={formData.showWhyWorkWithUs}
                onChange={handleChange}
                className="w-4 h-4 rounded text-[#0B2149] mt-0.5"
              />
              <div className="text-xs">
                <span className="font-bold text-[#0B2149] block">
                  Show &quot;Why Work With Us / Company Strengths&quot; Section
                </span>
                <span className="text-[#64748B]">
                  Per build requirements: Keep hidden until approved, verified company claims exist.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer">
              <input
                type="checkbox"
                name="showQualitySection"
                checked={formData.showQualitySection}
                onChange={handleChange}
                className="w-4 h-4 rounded text-[#0B2149] mt-0.5"
              />
              <div className="text-xs">
                <span className="font-bold text-[#0B2149] block">
                  Show &quot;Quality &amp; Sourcing Approach&quot; Section
                </span>
                <span className="text-[#64748B]">
                  Explains verified batch hygiene, moisture-barrier packaging, and testing philosophy.
                </span>
              </div>
            </label>

            <label className="flex items-start gap-3 p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] cursor-pointer">
              <input
                type="checkbox"
                name="showLeadership"
                checked={formData.showLeadership}
                onChange={handleChange}
                className="w-4 h-4 rounded text-[#0B2149] mt-0.5"
              />
              <div className="text-xs">
                <span className="font-bold text-[#0B2149] block">
                  Show &quot;Leadership &amp; Management Team&quot; Section
                </span>
                <span className="text-[#64748B]">
                  Keep hidden until official executive photos and credentials are confirmed.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="group inline-flex items-center gap-2 px-8 py-3 rounded-md bg-[#0B2149] text-[#F8FAFC] text-xs font-bold hover:bg-[#14356B] active:scale-[0.985] active:bg-[#071633] transition-all shadow-xs cursor-pointer"
          >
            {isSaving ? (
              <>
                <SpinnerIcon className="w-4 h-4 text-[#FBB040]" />
                <span>Saving to Supabase...</span>
              </>
            ) : (
              <>
                <SaveDiskIcon className="w-4 h-4 text-[#FBB040] icon-emblem" />
                <span>Save Website Settings</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

