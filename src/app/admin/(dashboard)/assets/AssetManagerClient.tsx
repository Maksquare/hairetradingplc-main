'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import {
  UploadCloudIcon,
  TrashIcon,
  CheckCircleIcon,
  AlertCircleIcon,
  SpinnerIcon,
  ExternalLinkIcon,
} from '@/components/icons/AppIcons';
import { ProductDto } from '@/lib/services/products';
import {
  formatBytesCompact,
  uploadFormDataWithProgress,
} from '@/lib/client/upload-with-progress';
import { UploadProgressBar } from '@/components/admin/UploadProgressBar';

interface ImageRecord {
  id: string;
  productId: string;
  productName: string;
  filePath: string;
  publicUrl: string;
  altText: string;
  isPrimary: boolean;
}

interface AssetManagerProps {
  products: ProductDto[];
}

export function AssetManagerClient({ products }: AssetManagerProps) {
  const initialImages: ImageRecord[] = products.flatMap((p) =>
    p.images.map((img) => ({
      id: img.id,
      productId: p.id,
      productName: p.name,
      filePath: img.filePath,
      publicUrl: img.publicUrl,
      altText: img.altText,
      isPrimary: img.isPrimary,
    }))
  );

  const [images, setImages] = useState<ImageRecord[]>(initialImages);
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [altText, setAltText] = useState('');
  const [isPrimary, setIsPrimary] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    percent: number;
    label: string;
    subLabel: string;
    phase: 'transferring' | 'processing' | 'done';
  } | null>(null);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!altText) {
        const prod = products.find((p) => p.id === selectedProductId);
        setAltText(`${prod ? prod.name : 'Food Ingredient'} packaging`);
      }
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !selectedProductId) {
      setNotification({ type: 'error', text: 'Please select both a file and target product.' });
      return;
    }

    setIsUploading(true);
    setNotification(null);
    setUploadProgress({
      percent: 2,
      label: `Uploading "${selectedFile.name}"...`,
      subLabel: `${formatBytesCompact(selectedFile.size)} • Preparing upload`,
      phase: 'transferring',
    });

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('productId', selectedProductId);
      formData.append('altText', altText);
      formData.append('isPrimary', isPrimary.toString());

      const data = await uploadFormDataWithProgress<{
        image: {
          id: string;
          filePath: string;
          publicUrl: string;
          altText: string;
          isPrimary: boolean;
        };
      }>('/api/admin/uploads/products', formData, (ev) => {
        setUploadProgress({
          percent: ev.percent,
          label: `Uploading "${selectedFile.name}"...`,
          subLabel:
            ev.phase === 'processing'
              ? 'Transferring to cPanel server storage & linking in Supabase...'
              : `${formatBytesCompact(ev.loadedBytes)} of ${formatBytesCompact(selectedFile.size)} transferred`,
          phase: ev.phase,
        });
      });

      const uploaded = data.image;
      const targetProd = products.find((p) => p.id === selectedProductId);

      const newRecord: ImageRecord = {
        id: uploaded.id,
        productId: selectedProductId,
        productName: targetProd?.name || 'Food Ingredient',
        filePath: uploaded.filePath,
        publicUrl: uploaded.publicUrl,
        altText: uploaded.altText,
        isPrimary: uploaded.isPrimary,
      };

      setUploadProgress({
        percent: 100,
        label: 'Upload completed!',
        subLabel: uploaded.filePath,
        phase: 'done',
      });

      setImages((prev) => {
        const updated = uploaded.isPrimary
          ? prev.map((item) =>
              item.productId === selectedProductId ? { ...item, isPrimary: false } : item
            )
          : prev;
        return [newRecord, ...updated];
      });
      setNotification({
        type: 'success',
        text: `File physically saved to cPanel (${uploaded.filePath}) and registered in Supabase!`,
      });

      setSelectedFile(null);
      setAltText('');
      setIsPrimary(false);
    } catch (err: unknown) {
      setNotification({
        type: 'error',
        text: err instanceof Error ? err.message : 'Upload failed',
      });
      setUploadProgress(null);
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadProgress(null), 1200);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this asset from cPanel and Supabase?')) {
      return;
    }

    try {
      const res = await fetch(`/api/admin/uploads/${id}?type=image`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Deletion failed');

      setImages((prev) => prev.filter((img) => img.id !== id));
      setNotification({
        type: 'success',
        text: 'Asset deleted from cPanel disk and Supabase records.',
      });
    } catch (err: unknown) {
      setNotification({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete error',
      });
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
          cPanel Server File Storage &amp; Asset Hub
        </h1>
        <p className="text-xs sm:text-sm text-[#475569]">
          All uploaded files are stored on cPanel disk storage (local or remote iconfurnituree.com bridge). URLs/paths are recorded in Supabase PostgreSQL.
        </p>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-xl text-xs flex items-center gap-3 ${
            notification.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircleIcon className="w-5 h-5 text-emerald-600 shrink-0 animate-check-pop" />
          ) : (
            <AlertCircleIcon className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span>{notification.text}</span>
        </div>
      )}

      {/* Upload Box Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6">
        <div className="group flex items-center gap-2 border-b border-[#E2E8F0] pb-3">
          <UploadCloudIcon className="w-4 h-4 text-[#D94E1B]" />
          <h2 className="font-serif text-lg font-bold text-[#0B2149]">
            Upload New Product Asset to cPanel Disk
          </h2>
        </div>

        <form onSubmit={handleUpload} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-end">
            <div className="sm:col-span-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Target Product
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs bg-[#F8FAFC] text-[#0F172A]"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.slug})
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                Choose File (WebP, PNG, JPEG, SVG)
              </label>
              <input
                type="file"
                required
                accept="image/webp,image/png,image/jpeg,image/svg+xml,image/avif"
                onChange={handleFileChange}
                className="w-full text-xs text-[#475569] file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#0B2149] file:text-[#F8FAFC] hover:file:bg-[#14356B] cursor-pointer"
              />
            </div>

            <div className="sm:col-span-3">
              <button
                type="submit"
                disabled={isUploading || !selectedFile}
                className="group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0B2149] text-[#F8FAFC] text-xs font-bold hover:bg-[#14356B] active:scale-[0.985] disabled:opacity-50 cursor-pointer shadow-xs transition-all"
              >
                {isUploading ? (
                  <>
                    <SpinnerIcon className="w-3.5 h-3.5 text-[#FBB040]" />
                    <span>Uploading...</span>
                  </>
                ) : (
                  <>
                    <UploadCloudIcon className="w-3.5 h-3.5 text-[#FBB040]" />
                    <span>Upload Asset</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-xs font-semibold text-[#0B2149] cursor-pointer">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(e) => setIsPrimary(e.target.checked)}
                className="w-4 h-4 rounded text-[#0B2149]"
              />
              <span>Set as primary product image</span>
            </label>
          </div>

          {uploadProgress && (
            <UploadProgressBar
              percent={uploadProgress.percent}
              label={uploadProgress.label}
              subLabel={uploadProgress.subLabel}
              phase={uploadProgress.phase}
            />
          )}
        </form>
      </div>

      {/* Existing Assets Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-lg font-bold text-[#0B2149]">
            Currently Stored cPanel Assets ({images.length})
          </h3>
          <span className="text-xs text-[#64748B]">
            Stored in: <code>assets/uploads/products/</code>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {images.map((img) => (
            <div
              key={img.id}
              className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden shadow-2xs flex flex-col justify-between"
            >
              <div className="relative h-44 w-full bg-[#F8FAFC] p-4 flex items-center justify-center">
                <Image
                  src={img.publicUrl}
                  alt={img.altText}
                  fill
                  className="object-contain p-2"
                  sizes="180px"
                />
                {img.isPrimary && (
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[9px] font-bold bg-[#0B2149] text-[#FBB040]">
                    Primary
                  </span>
                )}
              </div>

              <div className="p-4 space-y-2 text-xs border-t border-[#E2E8F0]">
                <div>
                  <span className="font-bold text-[#0B2149] block">{img.productName}</span>
                  <span className="text-[10px] text-[#64748B] font-mono truncate block" title={img.filePath}>
                    {img.filePath}
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-[#E2E8F0]/70">
                  <a
                    href={img.publicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group text-[#D94E1B] hover:underline flex items-center gap-1 font-semibold text-[11px]"
                  >
                    <span>View</span>
                    <ExternalLinkIcon className="w-3 h-3" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleDelete(img.id)}
                    className="text-red-600 hover:text-red-800 p-1 rounded active:scale-95 transition-transform cursor-pointer"
                    title="Delete from cPanel & Supabase"
                  >
                    <TrashIcon className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
