'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { useDropzone, FileRejection } from 'react-dropzone';
import {
  AlertCircleIcon,
  CheckIcon,
  ExternalLinkIcon,
  ImageBrokenIcon,
  ImageAddIcon,
  SpinnerIcon,
  ResetIcon,
  SaveDiskIcon,
  UploadCloudIcon,
} from '@/components/icons/AppIcons';
import {
  DEFAULT_SECTION_MEDIA,
  HeroSliderSlide,
  SECTION_MEDIA_DEFINITIONS,
  SectionImageKey,
  SectionMediaDefinition,
  SectionMediaGroup,
  SectionMediaMap,
  SectionMediaSlot,
  SliderSourceProduct,
} from '@/lib/section-media';
import { HeroSliderAdminPanel } from './HeroSliderAdminPanel';
import {
  formatBytesCompact,
  uploadFormDataWithProgress,
} from '@/lib/client/upload-with-progress';
import { UploadProgressBar } from '@/components/admin/UploadProgressBar';

const ACCEPTED_IMAGE_TYPES = {
  'image/webp': ['.webp'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/avif': ['.avif'],
  'image/svg+xml': ['.svg'],
};

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

interface SectionMediaClientProps {
  initialMedia: SectionMediaMap;
  initialSliderSlides: HeroSliderSlide[];
  products: SliderSourceProduct[];
  isDatabaseConfigured: boolean;
}

interface SectionMediaCardProps {
  def: SectionMediaDefinition;
  slot: SectionMediaSlot;
  onUpdated: (nextMedia: SectionMediaMap, message: string) => void;
}

function SectionMediaCard({ def, slot, onUpdated }: SectionMediaCardProps) {
  const [altText, setAltText] = useState(slot.alt);
  const [badge, setBadge] = useState(slot.badge || '');
  const [title, setTitle] = useState(slot.title || '');
  const [description, setDescription] = useState(slot.description || '');
  const [imgBroken, setImgBroken] = useState(false);
  const [isSavingText, setIsSavingText] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    percent: number;
    label: string;
    subLabel: string;
    phase: 'transferring' | 'processing' | 'done';
  } | null>(null);
  const [cardMessage, setCardMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const isUploading = Boolean(uploadProgress && uploadProgress.phase !== 'done');
  const isSpotlight = def.group === 'Home Packaging Spotlight';
  const hasCustomImage =
    Boolean(slot.imageUrl) && slot.imageUrl !== def.defaultImageUrl;

  const handleRejected = useCallback((rejections: FileRejection[]) => {
    if (rejections.length === 0) return;
    const first = rejections[0];
    const msg =
      first.errors[0]?.code === 'file-too-large'
        ? `"${first.file.name}" exceeds the 5 MB limit.`
        : first.errors[0]?.code === 'file-invalid-type'
        ? `"${first.file.name}" must be WEBP, PNG, JPG, AVIF, or SVG.`
        : first.errors[0]?.message || 'Invalid file selected.';
    setCardMessage({ type: 'error', text: msg });
  }, []);

  const handleUploadFile = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      setCardMessage(null);
      setUploadProgress({
        percent: 4,
        label: `Uploading "${file.name}"...`,
        subLabel: `${formatBytesCompact(file.size)} • Connecting to cPanel storage`,
        phase: 'transferring',
      });

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('sectionKey', def.key);
        formData.append('alt', altText.trim() || def.label);
        if (def.supportsCopy) {
          formData.append('badge', badge.trim());
          formData.append('title', title.trim());
          formData.append('description', description.trim());
        }

        const data = await uploadFormDataWithProgress<{
          success: boolean;
          sectionMedia: SectionMediaMap;
        }>('/api/admin/uploads/sections', formData, (ev) => {
          setUploadProgress({
            percent: ev.percent,
            label: `Uploading "${file.name}"...`,
            subLabel:
              ev.phase === 'processing'
                ? 'Saving image to cPanel & syncing Supabase...'
                : `${formatBytesCompact(ev.loadedBytes)} of ${formatBytesCompact(file.size)} transferred`,
            phase: ev.phase,
          });
        });

        setUploadProgress({
          percent: 100,
          label: 'Uploaded!',
          subLabel: 'Saved to cPanel and published to website.',
          phase: 'done',
        });
        setImgBroken(false);
        setCardMessage({
          type: 'success',
          text: 'Section image uploaded and updated live!',
        });
        onUpdated(data.sectionMedia, `Updated image for "${def.label}".`);
      } catch (err: unknown) {
        setUploadProgress(null);
        setCardMessage({
          type: 'error',
          text: err instanceof Error ? err.message : 'Upload failed.',
        });
      } finally {
        setTimeout(() => setUploadProgress(null), 1200);
      }
    },
    [altText, badge, def.key, def.label, def.supportsCopy, description, onUpdated, title]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDropAccepted: handleUploadFile,
    onDropRejected: handleRejected,
    accept: ACCEPTED_IMAGE_TYPES,
    maxSize: MAX_IMAGE_SIZE_BYTES,
    multiple: false,
    disabled: isUploading || isResetting,
  });

  const handleSaveCopy = async () => {
    setIsSavingText(true);
    setCardMessage(null);
    try {
      const res = await fetch('/api/admin/uploads/sections', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sectionKey: def.key,
          alt: altText,
          badge,
          title,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to update section text.');
      }
      setCardMessage({ type: 'success', text: 'Caption and alt text saved.' });
      onUpdated(data.sectionMedia, `Updated text for "${def.label}".`);
    } catch (err: unknown) {
      setCardMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save failed.',
      });
    } finally {
      setIsSavingText(false);
    }
  };

  const handleResetSlot = async () => {
    setIsResetting(true);
    setCardMessage(null);
    try {
      const res = await fetch(
        `/api/admin/uploads/sections?key=${encodeURIComponent(def.key)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to reset section.');
      }
      const resetSlot: SectionMediaSlot = data.slot || DEFAULT_SECTION_MEDIA[def.key];
      setAltText(resetSlot.alt);
      setBadge(resetSlot.badge || '');
      setTitle(resetSlot.title || '');
      setDescription(resetSlot.description || '');
      setImgBroken(false);
      setCardMessage({
        type: 'success',
        text: 'Reset section back to default.',
      });
      onUpdated(data.sectionMedia, `Reset "${def.label}" to default.`);
    } catch (err: unknown) {
      setCardMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Reset failed.',
      });
    } finally {
      setIsResetting(false);
    }
  };

  const defaultSlot = DEFAULT_SECTION_MEDIA[def.key];
  const isDirtyText =
    altText !== slot.alt ||
    (def.supportsCopy &&
      (badge !== (slot.badge || '') ||
        title !== (slot.title || '') ||
        description !== (slot.description || '')));

  const canReset =
    hasCustomImage ||
    slot.imageUrl !== defaultSlot.imageUrl ||
    slot.alt !== defaultSlot.alt ||
    (def.supportsCopy &&
      (slot.badge !== defaultSlot.badge ||
        slot.title !== defaultSlot.title ||
        slot.description !== defaultSlot.description));

  return (
    <div className="bg-white border border-[#E2E8F0] rounded-2xl overflow-hidden shadow-2xs flex flex-col">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-start justify-between gap-2">
        <div>
          <h3 className="font-serif text-base font-bold text-[#0B2149]">
            {def.label}
          </h3>
          <p className="text-[11px] text-[#64748B] mt-0.5">{def.subtitle}</p>
        </div>
        {canReset && (
          <button
            type="button"
            disabled={isResetting || isUploading}
            onClick={handleResetSlot}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#CBD5E1] bg-white text-[10px] font-semibold text-[#475569] hover:text-red-700 hover:border-red-300 shrink-0 disabled:opacity-50"
            title="Reset section image & copy to default"
          >
            {isResetting ? (
              <SpinnerIcon className="w-3 h-3" />
            ) : (
              <ResetIcon className="w-3 h-3" />
            )}
            <span>Reset</span>
          </button>
        )}
      </div>

      {/* Preview Stage */}
      <div
        className={`relative h-48 w-full flex items-center justify-center p-4 border-b border-[#E2E8F0] ${
          isSpotlight ? 'bg-[#0B2149]' : 'bg-[#F1F5F9]'
        }`}
      >
        {slot.imageUrl && !imgBroken ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={slot.imageUrl}
            alt={altText || def.label}
            onError={() => setImgBroken(true)}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center text-center gap-1.5 px-4">
            <ImageBrokenIcon
              className={`w-7 h-7 ${
                isSpotlight ? 'text-[#FBB040]/70' : 'text-[#94A3B8]'
              }`}
            />
            <span
              className={`text-xs font-semibold ${
                isSpotlight ? 'text-[#CBD5E1]' : 'text-[#475569]'
              }`}
            >
              {imgBroken
                ? 'Current file is missing on server — upload a replacement below'
                : 'No image set for this optional section yet'}
            </span>
          </div>
        )}
      </div>

      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-3.5">
          {cardMessage && (
            <div
              className={`animate-modal-pop p-2.5 rounded-lg text-[11px] flex items-center gap-2 border ${
                cardMessage.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              {cardMessage.type === 'success' ? (
                <CheckIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0 animate-check-pop" />
              ) : (
                <AlertCircleIcon className="w-3.5 h-3.5 text-red-600 shrink-0" />
              )}
              <span>{cardMessage.text}</span>
            </div>
          )}

          {/* Dropzone Uploader */}
          <div
            {...getRootProps()}
            className={`group rounded-xl border-2 border-dashed p-3.5 text-center transition-colors cursor-pointer ${
              isDragActive
                ? 'border-[#2563EB] bg-[#EEF4FF]'
                : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0B2149] hover:bg-[#EEF4FF]/40'
            } ${isUploading ? 'opacity-60 pointer-events-none' : ''}`}
          >
            <input {...getInputProps()} aria-label={`Upload image for ${def.label}`} />
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#0B2149]">
              <UploadCloudIcon className="w-4 h-4 text-[#2563EB]" />
              <span>
                {isDragActive ? 'Drop image here...' : 'Upload / Replace Image'}
              </span>
            </div>
            <p className="text-[10px] text-[#64748B] mt-1">{def.aspectHint}</p>
          </div>

          {uploadProgress && (
            <UploadProgressBar
              compact
              percent={uploadProgress.percent}
              label={uploadProgress.label}
              subLabel={uploadProgress.subLabel}
              phase={uploadProgress.phase}
            />
          )}

          {/* Alt Text & Optional Card Copy */}
          <div className="space-y-2.5 pt-1">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B2149] mb-1">
                Image Alt Description
              </label>
              <input
                type="text"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] text-xs text-[#0F172A]"
              />
            </div>

            {def.supportsCopy && (
              <>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B2149] mb-1">
                      Card Badge
                    </label>
                    <input
                      type="text"
                      value={badge}
                      onChange={(e) => setBadge(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B2149] mb-1">
                      Card Heading
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#0B2149] mb-1">
                    Card Description
                  </label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] text-xs text-[#0F172A] resize-none"
                  />
                </div>
              </>
            )}
          </div>
        </div>

        <div className="pt-2 flex items-center justify-between gap-2 border-t border-[#F1F5F9]">
          <span
            className="text-[10px] font-mono text-[#64748B] truncate"
            title={slot.imageUrl || 'Not set'}
          >
            {slot.imageUrl ? slot.imageUrl.split('/').pop() : 'optional slot'}
          </span>
          <button
            type="button"
            disabled={!isDirtyText || isSavingText || isUploading}
            onClick={handleSaveCopy}
            className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#0B2149] text-[#F8FAFC] text-[11px] font-bold hover:bg-[#14356B] active:scale-95 disabled:opacity-40 cursor-pointer shrink-0 transition-all"
          >
            {isSavingText ? (
              <SpinnerIcon className="w-3 h-3 text-[#FBB040]" />
            ) : (
              <SaveDiskIcon className="w-3 h-3 text-[#FBB040]" />
            )}
            <span>Save Text</span>
          </button>
        </div>
      </div>
    </div>
  );
}

const SECTION_GROUPS: SectionMediaGroup[] = [
  'Home Packaging Spotlight',
  'Brand Identity',
  'Home Page Sections',
  'Inner Page Banners',
];

export function SectionMediaClient({
  initialMedia,
  initialSliderSlides,
  products,
  isDatabaseConfigured,
}: SectionMediaClientProps) {
  const [mediaMap, setMediaMap] = useState<SectionMediaMap>(initialMedia);
  const [sliderSlides, setSliderSlides] = useState<HeroSliderSlide[]>(initialSliderSlides);
  const [globalNotice, setGlobalNotice] = useState<string | null>(null);

  const handleUpdated = useCallback((nextMedia: SectionMediaMap, message: string) => {
    setMediaMap(nextMedia);
    setGlobalNotice(message);
  }, []);

  const handleSlidesChange = useCallback(
    (nextSlides: HeroSliderSlide[], message: string) => {
      setSliderSlides(nextSlides);
      setGlobalNotice(message);
    },
    []
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0B2149] flex items-center gap-2.5">
            <ImageAddIcon className="w-7 h-7 text-[#D94E1B]" />
            <span>Website Section Images &amp; Branding</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Upload or replace images for every section across your website — including the Homepage Packaging Spotlight cards (15 g Special, 100 g, 500 g), Company Logo, Hero backdrop, Overview showcase, Wholesale banner, About page, and Catalog header.
          </p>
        </div>

        <Link
          href="/"
          target="_blank"
          className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2149] text-[#FBB040] text-xs font-bold hover:bg-[#14356B] active:scale-[0.985] transition-all shrink-0"
        >
          <span>Preview Live Website</span>
          <ExternalLinkIcon className="w-3.5 h-3.5" />
        </Link>
      </div>

      {!isDatabaseConfigured && (
        <div className="p-4 rounded-xl bg-[#EEF4FF] border border-[#BFDBFE] text-xs text-[#0B2149]">
          <strong className="font-bold">Database Not Configured:</strong> Configure your Supabase keys in <code className="font-mono">.env</code> and run <code className="font-mono">supabase/seed.sql</code> to save section images.
        </div>
      )}

      {globalNotice && (
        <div className="animate-modal-pop p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0 animate-check-pop" />
          <span>{globalNotice}</span>
        </div>
      )}

      {/* Hero Product Slider Multi-Image Manager */}
      <HeroSliderAdminPanel
        slides={sliderSlides}
        products={products}
        sectionMedia={mediaMap}
        onSlidesChange={handleSlidesChange}
      />

      {SECTION_GROUPS.map((group) => {
        const items = SECTION_MEDIA_DEFINITIONS.filter((d) => d.group === group);
        const gridCols =
          group === 'Home Packaging Spotlight' || group === 'Home Page Sections'
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            : 'grid-cols-1 md:grid-cols-2';

        return (
          <section key={group} className="space-y-4">
            <div className="border-b border-[#E2E8F0] pb-2 flex items-center justify-between">
              <h2 className="font-serif text-xl font-bold text-[#0B2149]">
                {group}
              </h2>
              <span className="text-[11px] font-semibold text-[#64748B]">
                {items.length} {items.length === 1 ? 'slot' : 'slots'}
              </span>
            </div>

            <div className={`grid ${gridCols} gap-6`}>
              {items.map((def) => (
                <SectionMediaCard
                  key={def.key}
                  def={def}
                  slot={mediaMap[def.key as SectionImageKey]}
                  onUpdated={handleUpdated}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
