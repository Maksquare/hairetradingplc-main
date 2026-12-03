'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone, FileRejection } from 'react-dropzone';
import {
  AlertCircleIcon,
  CheckIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ImageBrokenIcon,
  SpinnerIcon,
  SaveDiskIcon,
  SlideshowIcon,
  TrashIcon,
  UploadCloudIcon,
} from '@/components/icons/AppIcons';
import {
  buildHeroSliderItems,
  HeroSliderSlide,
  SectionMediaMap,
  SliderSourceProduct,
} from '@/lib/section-media';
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

interface HeroSliderAdminPanelProps {
  slides: HeroSliderSlide[];
  products: SliderSourceProduct[];
  sectionMedia: SectionMediaMap;
  onSlidesChange: (nextSlides: HeroSliderSlide[], notice: string) => void;
}

export function HeroSliderAdminPanel({
  slides,
  products,
  sectionMedia,
  onSlidesChange,
}: HeroSliderAdminPanelProps) {
  const [uploadProgress, setUploadProgress] = useState<{
    percent: number;
    label: string;
    subLabel: string;
    phase: 'transferring' | 'processing' | 'done';
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busySlideId, setBusySlideId] = useState<string | null>(null);
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  // Local draft edits for custom slide fields
  const [drafts, setDrafts] = useState<Record<string, HeroSliderSlide>>({});

  const getSlideValue = (slide: HeroSliderSlide): HeroSliderSlide =>
    drafts[slide.id] || slide;

  const updateDraftField = (
    slide: HeroSliderSlide,
    field: keyof HeroSliderSlide,
    value: string
  ) => {
    const current = getSlideValue(slide);
    setDrafts((prev) => ({
      ...prev,
      [slide.id]: {
        ...current,
        [field]: value,
      },
    }));
  };

  const handleRejected = useCallback((rejections: FileRejection[]) => {
    if (rejections.length === 0) return;
    const first = rejections[0];
    const msg =
      first.errors[0]?.code === 'file-too-large'
        ? `"${first.file.name}" exceeds the 5 MB limit.`
        : `"${first.file.name}" must be WEBP, PNG, JPG, AVIF, or SVG.`;
    setErrorMsg(msg);
  }, []);

  const handleDropAccepted = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      setErrorMsg(null);
      setStatusMsg(null);

      const total = acceptedFiles.length;
      setUploadProgress({
        percent: 3,
        label: `Uploading slider image 1 of ${total}: ${acceptedFiles[0].name}`,
        subLabel: `${formatBytesCompact(acceptedFiles[0].size)} • Preparing transfer`,
        phase: 'transferring',
      });

      let workingSlides = [...slides];

      try {
        for (let i = 0; i < total; i++) {
          const file = acceptedFiles[i];
          const formData = new FormData();
          formData.append('file', file);
          formData.append('sectionKey', 'hero_slider_slide');

          const data = await uploadFormDataWithProgress<{
            success: boolean;
            slide?: HeroSliderSlide;
            heroSliderSlides?: HeroSliderSlide[];
          }>('/api/admin/uploads/sections', formData, (ev) => {
            const overall = Math.round(((i + ev.percent / 100) / total) * 100);
            setUploadProgress({
              percent: overall,
              label: `Uploading slider image ${i + 1} of ${total}: ${file.name}`,
              subLabel:
                ev.phase === 'processing'
                  ? 'Saving to cPanel & linking in Hero Slider...'
                  : `${formatBytesCompact(ev.loadedBytes)} of ${formatBytesCompact(file.size)} transferred`,
              phase: ev.phase,
            });
          });

          if (data.heroSliderSlides) {
            workingSlides = data.heroSliderSlides;
          } else if (data.slide) {
            workingSlides = [...workingSlides, data.slide];
          }
          onSlidesChange(
            workingSlides,
            `Uploaded "${file.name}" to Hero Slider.`
          );
        }

        setUploadProgress({
          percent: 100,
          label:
            total === 1
              ? 'Hero slider image uploaded!'
              : `All ${total} hero slider images uploaded!`,
          subLabel: 'Now included in the homepage Hero Slider.',
          phase: 'done',
        });
        setStatusMsg(
          total === 1
            ? 'Custom slide uploaded and added to the Hero Slider.'
            : `${total} custom slides uploaded to the Hero Slider.`
        );
      } catch (err: unknown) {
        setUploadProgress(null);
        setErrorMsg(err instanceof Error ? err.message : 'Slider upload failed.');
      } finally {
        setTimeout(() => setUploadProgress(null), 1200);
      }
    },
    [onSlidesChange, slides]
  );

  const isUploading = Boolean(uploadProgress && uploadProgress.phase !== 'done');

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDropAccepted: handleDropAccepted,
    onDropRejected: handleRejected,
    accept: ACCEPTED_IMAGE_TYPES,
    maxSize: MAX_IMAGE_SIZE_BYTES,
    multiple: true,
    disabled: isUploading,
  });

  const handleSaveSlideText = async (slide: HeroSliderSlide) => {
    const edited = getSlideValue(slide);
    setBusySlideId(slide.id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/admin/uploads/sections', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update_slider_slide',
          slide: edited,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Failed to save slide text.');
      setDrafts((prev) => {
        const copy = { ...prev };
        delete copy[slide.id];
        return copy;
      });
      onSlidesChange(data.heroSliderSlides || slides, `Updated slider item "${edited.title}".`);
      setStatusMsg(`Saved slide details for "${edited.title}".`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to save slide.');
    } finally {
      setBusySlideId(null);
    }
  };

  const handleMoveSlide = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= slides.length) return;

    const reordered = [...slides];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);

    setBusySlideId(moved.id);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/admin/uploads/sections', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reorder_slider',
          orderedIds: reordered.map((s) => s.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Reorder failed.');
      onSlidesChange(data.heroSliderSlides || reordered, 'Reordered custom slider slides.');
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setBusySlideId(null);
    }
  };

  const handleDeleteSlide = async (slide: HeroSliderSlide) => {
    setBusySlideId(slide.id);
    setErrorMsg(null);
    setStatusMsg(null);
    try {
      const res = await fetch(
        `/api/admin/uploads/sections?slideId=${encodeURIComponent(slide.id)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || 'Delete failed.');
      onSlidesChange(data.heroSliderSlides || [], `Removed slide "${slide.title}".`);
      setStatusMsg(`Removed "${slide.title}" from the custom Hero Slider.`);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusySlideId(null);
    }
  };

  const combinedFeed = buildHeroSliderItems(products, slides, sectionMedia);

  return (
    <section className="space-y-4">
      <div className="border-b border-[#E2E8F0] pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="font-serif text-xl font-bold text-[#0B2149] flex items-center gap-2">
            <SlideshowIcon className="w-5 h-5 text-[#FBB040]" />
            <span>Homepage Hero Slider (All Images + Custom Slides)</span>
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            The Hero Slider automatically pulls every unique product image plus distinct custom slider slides below ({combinedFeed.length} unique slides active, duplicates removed automatically).
          </p>
        </div>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#0B2149] text-[#FBB040] text-[11px] font-bold shrink-0">
          {combinedFeed.length} Unique Slides
        </span>
      </div>

      {errorMsg && (
        <div className="animate-modal-pop p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div className="animate-modal-pop p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0 animate-check-pop" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Upload Custom Hero Slider Images Dropzone */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4 shadow-2xs">
        <div
          {...getRootProps()}
          className={`group rounded-xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer ${
            isDragActive
              ? 'border-[#2563EB] bg-[#EEF4FF]'
              : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0B2149] hover:bg-[#EEF4FF]/40'
          } ${isUploading ? 'opacity-60 pointer-events-none' : ''}`}
        >
          <input {...getInputProps()} aria-label="Upload Hero Slider images" />
          <div className="flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center shadow-2xs">
              <UploadCloudIcon className="w-5 h-5 text-[#2563EB]" />
            </div>
            <p className="text-xs font-bold text-[#0B2149]">
              {isDragActive
                ? 'Drop slider images here...'
                : 'Drag & drop additional Hero Slider images here, or click to select multiple files'}
            </p>
            <p className="text-[11px] text-[#64748B]">
              Supports WEBP, PNG, JPG, AVIF, SVG • Max 5 MB per file • Stored on cPanel disk
            </p>
          </div>
        </div>

        {uploadProgress && (
          <UploadProgressBar
            percent={uploadProgress.percent}
            label={uploadProgress.label}
            subLabel={uploadProgress.subLabel}
            phase={uploadProgress.phase}
          />
        )}

        {/* Custom Uploaded Slider Slides Grid */}
        {slides.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {slides.map((slide, idx) => {
              const edited = getSlideValue(slide);
              const isBusy = busySlideId === slide.id;
              const isDirty = Boolean(drafts[slide.id]);

              return (
                <div
                  key={slide.id}
                  className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden flex flex-col"
                >
                  <div className="relative h-40 w-full bg-[#0B2149] flex items-center justify-center p-3">
                    {!brokenUrls[slide.imageUrl] ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={slide.imageUrl}
                        alt={edited.alt}
                        onError={() =>
                          setBrokenUrls((prev) => ({ ...prev, [slide.imageUrl]: true }))
                        }
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <ImageBrokenIcon className="w-6 h-6 text-[#FBB040]/70" />
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-[#071633] text-[#FBB040] text-[10px] font-bold">
                      Custom Slide #{idx + 1}
                    </span>
                    {isBusy && (
                      <div className="absolute inset-0 bg-[#0B2149]/70 flex items-center justify-center">
                        <SpinnerIcon className="w-5 h-5 text-[#FBB040]" />
                      </div>
                    )}
                  </div>

                  <div className="p-3.5 space-y-2 text-xs bg-white flex-1">
                    <input
                      type="text"
                      value={edited.title}
                      onChange={(e) => updateDraftField(slide, 'title', e.target.value)}
                      placeholder="Slide Heading"
                      className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] text-xs font-semibold text-[#0B2149]"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={edited.badge}
                        onChange={(e) => updateDraftField(slide, 'badge', e.target.value)}
                        placeholder="Badge label"
                        className="w-full px-2 py-1 rounded border border-[#CBD5E1] text-[11px]"
                      />
                      <input
                        type="text"
                        value={edited.linkUrl}
                        onChange={(e) => updateDraftField(slide, 'linkUrl', e.target.value)}
                        placeholder="/products"
                        className="w-full px-2 py-1 rounded border border-[#CBD5E1] text-[11px] font-mono"
                      />
                    </div>
                    <input
                      type="text"
                      value={edited.alt}
                      onChange={(e) => updateDraftField(slide, 'alt', e.target.value)}
                      placeholder="Image alt description"
                      className="w-full px-2 py-1 rounded border border-[#CBD5E1] text-[11px]"
                    />

                    <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0 || isBusy}
                          onClick={() => handleMoveSlide(idx, -1)}
                          className="group p-1 rounded border border-[#E2E8F0] text-[#475569] hover:text-[#0B2149] active:scale-95 disabled:opacity-35 cursor-pointer"
                          title="Move left"
                        >
                          <CaretLeftIcon className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === slides.length - 1 || isBusy}
                          onClick={() => handleMoveSlide(idx, 1)}
                          className="group p-1 rounded border border-[#E2E8F0] text-[#475569] hover:text-[#0B2149] active:scale-95 disabled:opacity-35 cursor-pointer"
                          title="Move right"
                        >
                          <CaretRightIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={!isDirty || isBusy}
                          onClick={() => handleSaveSlideText(slide)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#0B2149] text-[#F8FAFC] text-[10px] font-bold active:scale-95 disabled:opacity-40 cursor-pointer"
                        >
                          <SaveDiskIcon className="w-3 h-3 text-[#FBB040]" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteSlide(slide)}
                          className="p-1 rounded text-red-600 hover:bg-red-50 active:scale-95 cursor-pointer"
                          title="Delete custom slide"
                        >
                          <TrashIcon className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Active Combined Feed Preview Strip */}
        <div className="pt-3 border-t border-[#E2E8F0]">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#0B2149] mb-2.5">
            Complete Slider Sequence Preview ({combinedFeed.length} Unique Images)
          </p>
          <div className="flex flex-wrap gap-2.5">
            {combinedFeed.map((item, idx) => (
              <div
                key={item.key}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] max-w-[230px]"
                title={`${item.title} (${item.source})`}
              >
                <div className="relative w-8 h-8 rounded bg-[#0B2149] flex items-center justify-center shrink-0 overflow-hidden p-0.5">
                  {!brokenUrls[item.imageUrl] ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={item.imageUrl}
                      alt={item.alt}
                      onError={() =>
                        setBrokenUrls((prev) => ({ ...prev, [item.imageUrl]: true }))
                      }
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <ImageBrokenIcon className="w-3.5 h-3.5 text-[#FBB040]/70" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-[#0B2149] truncate">
                    #{idx + 1} {item.title}
                  </p>
                  <p className="text-[9px] text-[#64748B] truncate">
                    {item.subtitle || item.badge}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
