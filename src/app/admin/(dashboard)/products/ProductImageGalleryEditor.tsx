'use client';

import React, { useCallback, useState } from 'react';
import { useDropzone, FileRejection } from 'react-dropzone';
import {
  AlertCircleIcon,
  CheckIcon,
  CaretLeftIcon,
  CaretRightIcon,
  ImageAddIcon,
  SpinnerIcon,
  RefreshIcon,
  StarIcon,
  TrashIcon,
  UploadCloudIcon,
} from '@/components/icons/AppIcons';
import { ProductImageDto } from '@/lib/services/products';
import {
  formatBytesCompact,
  uploadFormDataWithProgress,
  UploadProgressEvent,
} from '@/lib/client/upload-with-progress';
import { UploadProgressBar } from '@/components/admin/UploadProgressBar';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB (matches cpanel-storage.ts)

const ACCEPTED_IMAGE_TYPES = {
  'image/webp': ['.webp'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/avif': ['.avif'],
  'image/svg+xml': ['.svg'],
};

export interface QueuedProductImage {
  tempId: string;
  file: File;
  previewUrl: string;
  altText: string;
  isPrimary: boolean;
  uploadStatus?: 'queued' | 'uploading' | 'done' | 'error';
  uploadPercent?: number;
}

export interface GalleryBatchProgress {
  percent: number;
  label: string;
  subLabel?: string;
  phase: 'creating' | 'transferring' | 'processing' | 'done';
}

interface ProductImageGalleryEditorProps {
  mode: 'create' | 'edit';
  productId?: string;
  productName: string;
  images: ProductImageDto[];
  queuedImages: QueuedProductImage[];
  batchProgress?: GalleryBatchProgress | null;
  onImagesChange: (nextImages: ProductImageDto[]) => void;
  onQueuedImagesChange: React.Dispatch<React.SetStateAction<QueuedProductImage[]>>;
}

function getDefaultAltText(productName: string, fileName: string): string {
  const baseProduct = productName.trim() || 'Haire Trading PLC Product';
  const cleanFile = fileName.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ').trim();
  return cleanFile ? `${baseProduct} — ${cleanFile}` : `${baseProduct} Packaging`;
}

export function ProductImageGalleryEditor({
  mode,
  productId,
  productName,
  images,
  queuedImages,
  batchProgress,
  onImagesChange,
  onQueuedImagesChange,
}: ProductImageGalleryEditorProps) {
  const [busyMessage, setBusyMessage] = useState<string | null>(null);
  const [inlineProgress, setInlineProgress] = useState<GalleryBatchProgress | null>(null);
  const [busyImageId, setBusyImageId] = useState<string | null>(null);
  const [busyImagePercent, setBusyImagePercent] = useState<number>(0);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [galleryNotice, setGalleryNotice] = useState<string | null>(null);

  const handleRejectedFiles = useCallback((rejections: FileRejection[]) => {
    if (rejections.length === 0) return;
    const first = rejections[0];
    const reasons = first.errors.map((err) => {
      if (err.code === 'file-too-large') {
        return `"${first.file.name}" exceeds the 5 MB image size limit.`;
      }
      if (err.code === 'file-invalid-type') {
        return `"${first.file.name}" must be WEBP, JPG, PNG, AVIF, or SVG.`;
      }
      return err.message;
    });
    setGalleryError(reasons[0] || 'Selected file could not be added.');
  }, []);

  const uploadSingleFileToServer = useCallback(
    async (
      file: File,
      options: {
        altText: string;
        isPrimary: boolean;
        replaceImageId?: string;
        displayOrder?: number;
        onProgress?: (ev: UploadProgressEvent) => void;
      }
    ): Promise<ProductImageDto> => {
      if (!productId) {
        throw new Error('Save the product before uploading inline images.');
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('productId', productId);
      formData.append('altText', options.altText);
      formData.append('isPrimary', String(options.isPrimary));
      if (options.replaceImageId) {
        formData.append('replaceImageId', options.replaceImageId);
      }
      if (typeof options.displayOrder === 'number') {
        formData.append('displayOrder', String(options.displayOrder));
      }

      const data = await uploadFormDataWithProgress<{
        image?: {
          id: string;
          filePath: string;
          publicUrl: string;
          altText?: string;
          isPrimary?: boolean;
          displayOrder?: number;
        };
      }>('/api/admin/uploads/products', formData, options.onProgress);

      if (!data?.image) {
        throw new Error(`Failed to upload ${file.name}.`);
      }

      return {
        id: data.image.id,
        filePath: data.image.filePath,
        publicUrl: data.image.publicUrl,
        altText: data.image.altText || options.altText,
        isPrimary: Boolean(data.image.isPrimary),
        displayOrder:
          typeof data.image.displayOrder === 'number' ? data.image.displayOrder : 1,
      };
    },
    [productId]
  );

  const onDropAccepted = useCallback(
    async (acceptedFiles: File[]) => {
      if (acceptedFiles.length === 0) return;
      setGalleryError(null);
      setGalleryNotice(null);

      if (mode === 'create') {
        onQueuedImagesChange((prev) => {
          const hasPrimary = prev.some((item) => item.isPrimary);
          const additions: QueuedProductImage[] = acceptedFiles.map((file, idx) => ({
            tempId: `queued-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
            file,
            previewUrl: URL.createObjectURL(file),
            altText: getDefaultAltText(productName, file.name),
            isPrimary: !hasPrimary && idx === 0,
            uploadStatus: 'queued',
            uploadPercent: 0,
          }));
          return [...prev, ...additions];
        });
        return;
      }

      // Edit mode: immediately upload accepted files to cPanel & link in Supabase with real XHR progress
      const total = acceptedFiles.length;
      setBusyMessage(
        total === 1
          ? `Uploading "${acceptedFiles[0].name}" to cPanel storage...`
          : `Uploading ${total} images to cPanel storage...`
      );
      setInlineProgress({
        percent: 2,
        label: `Uploading image 1 of ${total}: ${acceptedFiles[0].name}`,
        subLabel: `${formatBytesCompact(acceptedFiles[0].size)} • Connecting to upload endpoint...`,
        phase: 'transferring',
      });

      let workingImages = [...images];
      let uploadedCount = 0;

      try {
        for (let i = 0; i < total; i++) {
          const file = acceptedFiles[i];
          const shouldBePrimary = workingImages.length === 0 && i === 0;
          const uploaded = await uploadSingleFileToServer(file, {
            altText: getDefaultAltText(productName, file.name),
            isPrimary: shouldBePrimary,
            onProgress: (ev) => {
              const overall = Math.round(((i + ev.percent / 100) / total) * 100);
              setInlineProgress({
                percent: overall,
                label: `Uploading image ${i + 1} of ${total}: ${file.name}`,
                subLabel:
                  ev.phase === 'processing'
                    ? 'Saving image to cPanel server & registering in Supabase...'
                    : `${formatBytesCompact(ev.loadedBytes)} of ${formatBytesCompact(file.size)} transferred`,
                phase: ev.phase,
              });
            },
          });

          if (uploaded.isPrimary) {
            workingImages = workingImages.map((img) => ({ ...img, isPrimary: false }));
          }
          workingImages = [...workingImages, uploaded].sort(
            (a, b) => a.displayOrder - b.displayOrder
          );
          uploadedCount += 1;
          onImagesChange(workingImages);
        }

        setInlineProgress({
          percent: 100,
          label:
            uploadedCount === 1
              ? 'Upload complete!'
              : `All ${uploadedCount} images uploaded!`,
          subLabel: 'Saved to cPanel storage & synced to Supabase.',
          phase: 'done',
        });

        setGalleryNotice(
          uploadedCount === 1
            ? 'Image uploaded and saved to cPanel storage.'
            : `${uploadedCount} images uploaded and saved to cPanel storage.`
        );
      } catch (err: unknown) {
        setGalleryError(
          err instanceof Error ? err.message : 'Image upload failed.'
        );
        setInlineProgress(null);
      } finally {
        setBusyMessage(null);
        setTimeout(() => setInlineProgress(null), 1200);
      }
    },
    [mode, images, onImagesChange, onQueuedImagesChange, productName, uploadSingleFileToServer]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDropAccepted,
    onDropRejected: handleRejectedFiles,
    accept: ACCEPTED_IMAGE_TYPES,
    maxSize: MAX_IMAGE_SIZE_BYTES,
    multiple: true,
    disabled: Boolean(busyMessage || batchProgress),
  });

  // ---- Edit Mode Handlers ----
  const handleReplaceExistingImage = async (
    targetImg: ProductImageDto,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setGalleryError(`"${file.name}" exceeds the 5 MB image size limit.`);
      return;
    }

    setGalleryError(null);
    setGalleryNotice(null);
    setBusyImageId(targetImg.id);
    setBusyImagePercent(5);

    try {
      const replaced = await uploadSingleFileToServer(file, {
        altText: targetImg.altText || getDefaultAltText(productName, file.name),
        isPrimary: targetImg.isPrimary,
        replaceImageId: targetImg.id,
        displayOrder: targetImg.displayOrder,
        onProgress: (ev) => {
          setBusyImagePercent(ev.percent);
        },
      });

      const nextList = images.map((img) =>
        img.id === targetImg.id ? replaced : img
      );
      onImagesChange(nextList);
      setGalleryNotice('Product image replaced cleanly in cPanel storage.');
    } catch (err: unknown) {
      setGalleryError(err instanceof Error ? err.message : 'Failed to replace image.');
    } finally {
      setBusyImageId(null);
      setBusyImagePercent(0);
    }
  };

  const handleSetExistingPrimary = async (imageId: string) => {
    setGalleryError(null);
    setGalleryNotice(null);
    setBusyImageId(imageId);

    try {
      const res = await fetch(`/api/admin/uploads/${imageId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPrimary: true }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to update primary image.');
      }

      onImagesChange(
        images.map((img) => ({
          ...img,
          isPrimary: img.id === imageId,
        }))
      );
      setGalleryNotice('Primary product image updated.');
    } catch (err: unknown) {
      setGalleryError(err instanceof Error ? err.message : 'Failed to update primary image.');
    } finally {
      setBusyImageId(null);
    }
  };

  const handleMoveExistingImage = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (!productId || targetIndex < 0 || targetIndex >= images.length) return;

    const reordered = [...images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const normalized = reordered.map((img, idx) => ({
      ...img,
      displayOrder: idx + 1,
    }));

    setGalleryError(null);
    setBusyImageId(moved.id);

    try {
      const res = await fetch(`/api/admin/uploads/${productId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reorder',
          orderedIds: normalized.map((img) => img.id),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to reorder images.');
      }
      onImagesChange(normalized);
    } catch (err: unknown) {
      setGalleryError(err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setBusyImageId(null);
    }
  };

  const handleDeleteExistingImage = async (imageId: string) => {
    const target = images.find((img) => img.id === imageId);
    if (!target) return;

    setGalleryError(null);
    setGalleryNotice(null);
    setBusyImageId(imageId);

    try {
      const res = await fetch(`/api/admin/uploads/${imageId}?type=image`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete image.');
      }

      const remaining = images.filter((img) => img.id !== imageId);
      if (target.isPrimary && remaining.length > 0 && !remaining.some((r) => r.isPrimary)) {
        remaining[0] = { ...remaining[0], isPrimary: true };
      }
      onImagesChange(remaining);
      setGalleryNotice('Image removed from Supabase and unlinked from cPanel storage.');
    } catch (err: unknown) {
      setGalleryError(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusyImageId(null);
    }
  };

  // ---- Create Mode Queue Handlers ----
  const handleSetQueuedPrimary = (tempId: string) => {
    onQueuedImagesChange((prev) =>
      prev.map((item) => ({
        ...item,
        isPrimary: item.tempId === tempId,
      }))
    );
  };

  const handleReplaceQueuedFile = (
    tempId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setGalleryError(`"${file.name}" exceeds the 5 MB image size limit.`);
      return;
    }
    setGalleryError(null);

    onQueuedImagesChange((prev) =>
      prev.map((item) => {
        if (item.tempId !== tempId) return item;
        URL.revokeObjectURL(item.previewUrl);
        return {
          ...item,
          file,
          previewUrl: URL.createObjectURL(file),
          altText: item.altText || getDefaultAltText(productName, file.name),
        };
      })
    );
  };

  const handleMoveQueuedImage = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= queuedImages.length) return;
    onQueuedImagesChange((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const handleRemoveQueuedImage = (tempId: string) => {
    onQueuedImagesChange((prev) => {
      const target = prev.find((item) => item.tempId === tempId);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
      }
      const next = prev.filter((item) => item.tempId !== tempId);
      if (target?.isPrimary && next.length > 0 && !next.some((item) => item.isPrimary)) {
        next[0] = { ...next[0], isPrimary: true };
      }
      return next;
    });
  };

  const handleQueuedAltChange = (tempId: string, altText: string) => {
    onQueuedImagesChange((prev) =>
      prev.map((item) => (item.tempId === tempId ? { ...item, altText } : item))
    );
  };

  const imageCount = mode === 'create' ? queuedImages.length : images.length;

  return (
    <div className="border-t border-[#E2E8F0] pt-5 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2149] flex items-center gap-2">
            <ImageAddIcon className="w-4 h-4 text-[#D94E1B]" />
            <span>
              Product Images &amp; Gallery ({imageCount})
            </span>
          </h4>
          <p className="text-[11px] text-[#64748B]">
            {mode === 'create'
              ? 'Upload one or more packaging photos now. Images will save to cPanel storage as soon as you create the product.'
              : 'Add new packaging angles, replace the current photo inline, reorder gallery slides, or choose the primary thumbnail.'}
          </p>
        </div>
      </div>

      {galleryError && (
        <div className="animate-modal-pop p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
          <AlertCircleIcon className="w-4 h-4 shrink-0 text-red-600" />
          <span>{galleryError}</span>
        </div>
      )}

      {galleryNotice && (
        <div className="animate-modal-pop p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
          <CheckIcon className="w-4 h-4 shrink-0 text-emerald-600 animate-check-pop" />
          <span>{galleryNotice}</span>
        </div>
      )}

      {/* Drag & Drop Upload Zone (react-dropzone) */}
      <div
        {...getRootProps()}
        className={`group rounded-xl border-2 border-dashed p-5 text-center transition-colors cursor-pointer ${
          isDragActive
            ? 'border-[#2563EB] bg-[#EEF4FF]'
            : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0B2149] hover:bg-[#EEF4FF]/50'
        } ${busyMessage || batchProgress ? 'opacity-60 pointer-events-none' : ''}`}
      >
        <input {...getInputProps()} aria-label="Upload product images" />
        <div className="flex flex-col items-center gap-1.5">
          <div className="w-10 h-10 rounded-full bg-white border border-[#E2E8F0] flex items-center justify-center text-[#0B2149] shadow-2xs">
            {busyMessage ? (
              <SpinnerIcon className="w-5 h-5 text-[#D94E1B]" />
            ) : (
              <UploadCloudIcon className="w-5 h-5 text-[#2563EB]" />
            )}
          </div>
          <p className="text-xs font-bold text-[#0B2149]">
            {busyMessage
              ? busyMessage
              : isDragActive
              ? 'Drop product images here...'
              : mode === 'create'
              ? 'Drag & drop product images here, or click to select files'
              : 'Drag & drop new images here, or click to upload to this product'}
          </p>
          <p className="text-[11px] text-[#64748B]">
            Supports WEBP, PNG, JPG, AVIF, SVG • Max 5 MB per file • Multiple selection allowed
          </p>
        </div>
      </div>

      {/* Real-time Upload Progress Bar (Inline Edit or Create Batch) */}
      {(inlineProgress || batchProgress) && (
        <UploadProgressBar
          percent={(inlineProgress || batchProgress)!.percent}
          label={(inlineProgress || batchProgress)!.label}
          subLabel={(inlineProgress || batchProgress)!.subLabel}
          phase={(inlineProgress || batchProgress)!.phase}
        />
      )}

      {/* Create Mode Queued Image Previews */}
      {mode === 'create' && queuedImages.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {queuedImages.map((item, idx) => (
            <div
              key={item.tempId}
              className={`rounded-xl border bg-white p-3 flex flex-col gap-2.5 transition-shadow ${
                item.isPrimary
                  ? 'border-[#FBB040] ring-2 ring-[#FBB040]/30'
                  : 'border-[#E2E8F0]'
              }`}
            >
              <div className="relative aspect-[4/3] rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden flex items-center justify-center p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.previewUrl}
                  alt={item.altText || item.file.name}
                  className="max-h-full max-w-full object-contain"
                />
                {item.isPrimary && (
                  <span className="animate-check-pop absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0B2149] text-[#FBB040] text-[10px] font-bold">
                    <StarIcon weight="fill" className="w-3 h-3" />
                    PRIMARY
                  </span>
                )}
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-white/90 border border-[#E2E8F0] text-[10px] font-mono text-[#475569]">
                  #{idx + 1}
                </span>

                {(item.uploadStatus === 'uploading' || item.uploadStatus === 'done') && (
                  <div className="absolute inset-x-2 bottom-2 rounded-lg bg-white/95 border border-[#E2E8F0] p-2 shadow-xs">
                    <UploadProgressBar
                      compact
                      percent={item.uploadPercent ?? (item.uploadStatus === 'done' ? 100 : 10)}
                      label={
                        item.uploadStatus === 'done'
                          ? 'Saved to cPanel'
                          : 'Uploading...'
                      }
                      phase={item.uploadStatus === 'done' ? 'done' : 'transferring'}
                    />
                  </div>
                )}
              </div>

              <div className="text-[11px] text-[#475569] truncate font-mono" title={item.file.name}>
                {item.file.name} ({formatBytesCompact(item.file.size)})
              </div>

              <input
                type="text"
                value={item.altText}
                onChange={(e) => handleQueuedAltChange(item.tempId, e.target.value)}
                placeholder="Image alt text"
                className="w-full px-2.5 py-1 rounded border border-[#CBD5E1] text-[11px] text-[#0F172A]"
              />

              <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#F1F5F9]">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMoveQueuedImage(idx, -1)}
                    disabled={idx === 0}
                    className="group p-1 rounded border border-[#E2E8F0] text-[#475569] hover:text-[#0B2149] active:scale-95 disabled:opacity-35 cursor-pointer"
                    title="Move left"
                  >
                    <CaretLeftIcon className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveQueuedImage(idx, 1)}
                    disabled={idx === queuedImages.length - 1}
                    className="group p-1 rounded border border-[#E2E8F0] text-[#475569] hover:text-[#0B2149] active:scale-95 disabled:opacity-35 cursor-pointer"
                    title="Move right"
                  >
                    <CaretRightIcon className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  {!item.isPrimary && (
                    <button
                      type="button"
                      onClick={() => handleSetQueuedPrimary(item.tempId)}
                      className="px-2 py-1 rounded bg-[#EEF4FF] text-[#0B2149] text-[10px] font-bold hover:bg-[#DBEAFE] active:scale-95 cursor-pointer"
                    >
                      Set Primary
                    </button>
                  )}

                  <label className="group cursor-pointer inline-flex items-center gap-1 px-2 py-1 rounded border border-[#CBD5E1] text-[10px] font-semibold text-[#0B2149] hover:bg-[#F8FAFC]">
                    <RefreshIcon className="w-3 h-3" />
                    <span>Replace</span>
                    <input
                      type="file"
                      accept=".webp,.jpg,.jpeg,.png,.avif,.svg"
                      onChange={(e) => handleReplaceQueuedFile(item.tempId, e)}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => handleRemoveQueuedImage(item.tempId)}
                    className="p-1 rounded text-red-600 hover:bg-red-50 active:scale-95 cursor-pointer"
                    title="Remove image"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Mode Saved Images Gallery */}
      {mode === 'edit' && images.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {images.map((img, idx) => {
            const isCardBusy = busyImageId === img.id;
            const fileName = img.filePath.split('/').pop() || img.filePath;

            return (
              <div
                key={img.id}
                className={`rounded-xl border bg-white p-3 flex flex-col gap-2.5 transition-shadow ${
                  img.isPrimary
                    ? 'border-[#FBB040] ring-2 ring-[#FBB040]/30'
                    : 'border-[#E2E8F0]'
                }`}
              >
                <div className="relative aspect-[4/3] rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] overflow-hidden flex items-center justify-center p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.publicUrl}
                    alt={img.altText || productName}
                    className="max-h-full max-w-full object-contain"
                  />
                  {img.isPrimary && (
                    <span className="animate-check-pop absolute top-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0B2149] text-[#FBB040] text-[10px] font-bold">
                      <StarIcon weight="fill" className="w-3 h-3" />
                      PRIMARY
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-white/90 border border-[#E2E8F0] text-[10px] font-mono text-[#475569]">
                    #{idx + 1}
                  </span>
                  {isCardBusy && (
                    <div className="absolute inset-0 bg-white/90 flex flex-col items-center justify-center p-3 gap-2">
                      {busyImagePercent > 0 ? (
                        <UploadProgressBar
                          compact
                          percent={busyImagePercent}
                          label="Replacing image..."
                          phase={busyImagePercent >= 90 ? 'processing' : 'transferring'}
                        />
                      ) : (
                        <SpinnerIcon className="w-5 h-5 text-[#0B2149]" />
                      )}
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#0B2149] truncate" title={img.altText}>
                    {img.altText || 'Product packaging visual'}
                  </p>
                  <p className="text-[10px] font-mono text-[#64748B] truncate" title={img.filePath}>
                    {fileName}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-1 pt-1 border-t border-[#F1F5F9]">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0 || isCardBusy}
                      onClick={() => handleMoveExistingImage(idx, -1)}
                      className="group p-1 rounded border border-[#E2E8F0] text-[#475569] hover:text-[#0B2149] active:scale-95 disabled:opacity-35 cursor-pointer"
                      title="Move left"
                    >
                      <CaretLeftIcon className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1 || isCardBusy}
                      onClick={() => handleMoveExistingImage(idx, 1)}
                      className="group p-1 rounded border border-[#E2E8F0] text-[#475569] hover:text-[#0B2149] active:scale-95 disabled:opacity-35 cursor-pointer"
                      title="Move right"
                    >
                      <CaretRightIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!img.isPrimary && (
                      <button
                        type="button"
                        disabled={isCardBusy}
                        onClick={() => handleSetExistingPrimary(img.id)}
                        className="px-2 py-1 rounded bg-[#EEF4FF] text-[#0B2149] text-[10px] font-bold hover:bg-[#DBEAFE] active:scale-95 disabled:opacity-50 cursor-pointer"
                      >
                        Set Primary
                      </button>
                    )}

                    <label className="group cursor-pointer inline-flex items-center gap-1 px-2 py-1 rounded border border-[#CBD5E1] text-[10px] font-semibold text-[#0B2149] hover:bg-[#F8FAFC]">
                      <RefreshIcon className="w-3 h-3" />
                      <span>Change</span>
                      <input
                        type="file"
                        accept=".webp,.jpg,.jpeg,.png,.avif,.svg"
                        disabled={isCardBusy}
                        onChange={(e) => handleReplaceExistingImage(img, e)}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      disabled={isCardBusy}
                      onClick={() => handleDeleteExistingImage(img.id)}
                      className="p-1 rounded text-red-600 hover:bg-red-50 active:scale-95 disabled:opacity-50 cursor-pointer"
                      title="Delete image"
                    >
                      <TrashIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
