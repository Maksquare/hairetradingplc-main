'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  PlusIcon,
  EditPencilIcon,
  TrashIcon,
  CheckIcon,
  CloseIcon,
  ExternalLinkIcon,
  SpinnerIcon,
  AlertCircleIcon,
  UploadCloudIcon,
  InfoIcon,
} from '@/components/icons/AppIcons';
import { CategoryDto, ProductDto, ProductImageDto } from '@/lib/services/products';
import {
  formatBytesCompact,
  uploadFormDataWithProgress,
} from '@/lib/client/upload-with-progress';
import { UploadProgressBar } from '@/components/admin/UploadProgressBar';
import {
  GalleryBatchProgress,
  ProductImageGalleryEditor,
  QueuedProductImage,
} from './ProductImageGalleryEditor';

interface ProductManagerProps {
  initialProducts: ProductDto[];
  categories: CategoryDto[];
  isDatabaseConfigured: boolean;
}

interface PackagingFormRow {
  formatName: string;
  size: string;
  netWeight: string;
  description: string;
}

interface SpecFormRow {
  key: string;
  value: string;
}

function slugifyName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const FALLBACK_PLACEHOLDER_IMG =
  '/assets/uploads/products/sum-mandazy-baking-powder-500g-box.png';

export function ProductManagerClient({
  initialProducts,
  categories,
  isDatabaseConfigured,
}: ProductManagerProps) {
  const [products, setProducts] = useState<ProductDto[]>(initialProducts);
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  // Queued image files while adding a new product
  const [queuedImages, setQueuedImages] = useState<QueuedProductImage[]>([]);
  const [uploadProgress, setUploadProgress] = useState<GalleryBatchProgress | null>(null);

  // Packaging, features & specification rows inside modal
  const [packagingList, setPackagingList] = useState<PackagingFormRow[]>([]);
  const [featuresText, setFeaturesText] = useState('');
  const [specsList, setSpecsList] = useState<SpecFormRow[]>([]);

  // Product deletion confirmation state
  const [productToDelete, setProductToDelete] = useState<ProductDto | null>(null);
  const [isDeletingProduct, setIsDeletingProduct] = useState(false);
  const [tableNotice, setTableNotice] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const revokeQueuedPreviews = (items: QueuedProductImage[]) => {
    items.forEach((item) => URL.revokeObjectURL(item.previewUrl));
  };

  const handleCloseModal = () => {
    revokeQueuedPreviews(queuedImages);
    setQueuedImages([]);
    setUploadProgress(null);
    setEditingProduct(null);
    setIsCreating(false);
    setSaveMessage(null);
  };

  const handleCreateNew = () => {
    const defaultCategory = categories[0];
    const nextOrder =
      products.reduce((max, p) => Math.max(max, p.displayOrder || 0), 0) + 1;

    revokeQueuedPreviews(queuedImages);
    setQueuedImages([]);
    setIsCreating(true);
    setSlugTouched(false);
    setSaveMessage(null);
    setTableNotice(null);

    setEditingProduct({
      id: '',
      categoryId: defaultCategory?.id || '',
      name: '',
      slug: '',
      shortDescription: '',
      fullDescription: '',
      categoryName: defaultCategory?.name || 'Food Ingredients',
      categorySlug: defaultCategory?.slug || 'food-ingredients',
      isPublished: true,
      isFeatured: false,
      displayOrder: nextOrder,
      seoTitle: '',
      seoDescription: '',
      features: [],
      specifications: {},
      storageInstructions: 'Store in a cool, dry place away from humidity.',
      packagingFormatsSummary: '',
      packagingOptions: [],
      images: [],
      primaryImage: FALLBACK_PLACEHOLDER_IMG,
    });

    setPackagingList([
      {
        formatName: 'Commercial Pack',
        size: '500 g',
        netWeight: '500 g net',
        description: '',
      },
    ]);
    setFeaturesText('');
    setSpecsList([
      { key: 'Brand', value: 'Haire Trading PLC' },
      { key: 'Origin', value: 'Made in Ethiopia — Haire Trading PLC' },
    ]);
  };

  const handleEdit = (prod: ProductDto) => {
    revokeQueuedPreviews(queuedImages);
    setQueuedImages([]);
    setIsCreating(false);
    setSlugTouched(true);
    setSaveMessage(null);
    setTableNotice(null);

    const matchedCategory =
      categories.find((c) => c.id === prod.categoryId) ||
      categories.find((c) => c.slug === prod.categorySlug);

    setEditingProduct({
      ...prod,
      categoryId: matchedCategory?.id || prod.categoryId || '',
    });

    setPackagingList(
      prod.packagingOptions.map((pk) => ({
        formatName: pk.formatName,
        size: pk.size,
        netWeight: pk.netWeight || '',
        description: pk.description || '',
      }))
    );
    setFeaturesText((prod.features || []).join('\n'));
    setSpecsList(
      Object.entries(prod.specifications || {}).map(([key, value]) => ({
        key,
        value,
      }))
    );
  };

  const handleProductNameChange = (value: string) => {
    if (!editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      name: value,
      slug: isCreating && !slugTouched ? slugifyName(value) : editingProduct.slug,
    });
  };

  const handleCategoryChange = (categoryId: string) => {
    if (!editingProduct) return;
    const cat = categories.find((c) => c.id === categoryId);
    setEditingProduct({
      ...editingProduct,
      categoryId,
      categoryName: cat?.name || editingProduct.categoryName,
      categorySlug: cat?.slug || editingProduct.categorySlug,
    });
  };

  const handleAddPackagingRow = () => {
    setPackagingList((prev) => [
      ...prev,
      { formatName: 'New Format', size: '500 g', netWeight: '', description: '' },
    ]);
  };

  const handleRemovePackagingRow = (index: number) => {
    setPackagingList((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePackagingChange = (
    index: number,
    field: keyof PackagingFormRow,
    val: string
  ) => {
    setPackagingList((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleAddSpecRow = () => {
    setSpecsList((prev) => [...prev, { key: '', value: '' }]);
  };

  const handleSpecChange = (index: number, field: 'key' | 'value', val: string) => {
    setSpecsList((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: val };
      return copy;
    });
  };

  const handleRemoveSpecRow = (index: number) => {
    setSpecsList((prev) => prev.filter((_, idx) => idx !== index));
  };

  // Sync inline Edit gallery mutations to both open modal and background table row
  const handleInlineGalleryChange = (nextImages: ProductImageDto[]) => {
    const nextPrimary =
      nextImages.find((img) => img.isPrimary)?.publicUrl ||
      nextImages[0]?.publicUrl ||
      FALLBACK_PLACEHOLDER_IMG;

    setEditingProduct((prev) =>
      prev ? { ...prev, images: nextImages, primaryImage: nextPrimary } : prev
    );

    if (editingProduct?.id) {
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? { ...p, images: nextImages, primaryImage: nextPrimary }
            : p
        )
      );
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (isCreating && !editingProduct.categoryId) {
      setSaveMessage({
        type: 'error',
        text: 'Please choose a product category before creating the product.',
      });
      return;
    }

    if (isCreating && queuedImages.length === 0) {
      setSaveMessage({
        type: 'error',
        text: 'Please upload at least one product image before creating the product.',
      });
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);
    if (isCreating) {
      setUploadProgress({
        percent: 8,
        label: 'Step 1 of 2: Saving product details to Supabase...',
        subLabel: editingProduct.name.trim(),
        phase: 'creating',
      });
    }

    const parsedFeatures = featuresText
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    const parsedSpecs: Record<string, string> = {};
    specsList.forEach(({ key, value }) => {
      const k = key.trim();
      const v = value.trim();
      if (k && v) {
        parsedSpecs[k] = v;
      }
    });

    try {
      const payload = {
        id: isCreating ? undefined : editingProduct.id,
        category_id: editingProduct.categoryId || undefined,
        name: editingProduct.name.trim(),
        slug: slugifyName(editingProduct.slug || editingProduct.name),
        short_description: editingProduct.shortDescription.trim(),
        full_description: editingProduct.fullDescription.trim(),
        storage_instructions: editingProduct.storageInstructions?.trim() || null,
        packaging_formats_summary: editingProduct.packagingFormatsSummary?.trim() || null,
        is_published: editingProduct.isPublished,
        is_featured: editingProduct.isFeatured,
        display_order: editingProduct.displayOrder,
        seo_title: editingProduct.seoTitle?.trim() || null,
        seo_description: editingProduct.seoDescription?.trim() || null,
        features: parsedFeatures,
        specifications: parsedSpecs,
        packaging_options: packagingList
          .filter((pk) => pk.formatName.trim() && pk.size.trim())
          .map((pk, idx) => ({
            format_name: pk.formatName.trim(),
            size: pk.size.trim(),
            net_weight: pk.netWeight.trim() || null,
            description: pk.description.trim() || null,
            display_order: idx + 1,
            is_available: true,
          })),
      };

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Failed to save product.');
      }

      const savedProductId: string = data.productId || editingProduct.id;
      let normalizedProduct: ProductDto = data.product || {
        ...editingProduct,
        id: savedProductId,
        slug: payload.slug,
        features: parsedFeatures,
        specifications: parsedSpecs,
        packagingOptions: payload.packaging_options.map((pk, idx) => ({
          id: `pk-${idx}`,
          formatName: pk.format_name,
          size: pk.size,
          netWeight: pk.net_weight,
          description: pk.description,
          isAvailable: true,
          displayOrder: idx + 1,
        })),
      };

      // Upload queued images sequentially with real XHR progress bar when creating a new product
      if (isCreating && queuedImages.length > 0) {
        const uploadedImages: ProductImageDto[] = [];
        const total = queuedImages.length;

        try {
          for (let idx = 0; idx < total; idx++) {
            const q = queuedImages[idx];
            setQueuedImages((prev) =>
              prev.map((item, qIdx) =>
                qIdx === idx ? { ...item, uploadStatus: 'uploading', uploadPercent: 4 } : item
              )
            );

            const formData = new FormData();
            formData.append('file', q.file);
            formData.append('productId', savedProductId);
            formData.append(
              'altText',
              q.altText.trim() || `${normalizedProduct.name} Packaging`
            );
            formData.append('isPrimary', String(q.isPrimary));
            formData.append('displayOrder', String(idx + 1));

            const uploadData = await uploadFormDataWithProgress<{
              image?: {
                id: string;
                filePath: string;
                publicUrl: string;
                altText: string;
                isPrimary?: boolean;
                displayOrder?: number;
              };
            }>('/api/admin/uploads/products', formData, (ev) => {
              const overallPercent = Math.round(15 + ((idx + ev.percent / 100) / total) * 85);
              setQueuedImages((prev) =>
                prev.map((item, qIdx) =>
                  qIdx === idx ? { ...item, uploadPercent: ev.percent } : item
                )
              );
              setUploadProgress({
                percent: overallPercent,
                label: `Step 2 of 2: Uploading image ${idx + 1} of ${total} (${q.file.name})`,
                subLabel:
                  ev.phase === 'processing'
                    ? 'Saving to cPanel storage & linking in Supabase...'
                    : `${formatBytesCompact(ev.loadedBytes)} of ${formatBytesCompact(q.file.size)} transferred`,
                phase: ev.phase,
              });
            });

            if (!uploadData?.image) {
              throw new Error(`Failed to upload image "${q.file.name}".`);
            }

            setQueuedImages((prev) =>
              prev.map((item, qIdx) =>
                qIdx === idx ? { ...item, uploadStatus: 'done', uploadPercent: 100 } : item
              )
            );

            uploadedImages.push({
              id: uploadData.image.id,
              filePath: uploadData.image.filePath,
              publicUrl: uploadData.image.publicUrl,
              altText: uploadData.image.altText,
              isPrimary: Boolean(uploadData.image.isPrimary),
              displayOrder:
                typeof uploadData.image.displayOrder === 'number'
                  ? uploadData.image.displayOrder
                  : idx + 1,
            });
          }

          setUploadProgress({
            percent: 100,
            label: 'All product images uploaded & saved!',
            subLabel: `${uploadedImages.length} image(s) stored cleanly.`,
            phase: 'done',
          });
        } catch (uploadErr: unknown) {
          // Prevent duplicate product creation if image upload partially fails
          const partialProduct: ProductDto = {
            ...normalizedProduct,
            images: uploadedImages,
            primaryImage:
              uploadedImages.find((img) => img.isPrimary)?.publicUrl ||
              uploadedImages[0]?.publicUrl ||
              FALLBACK_PLACEHOLDER_IMG,
          };
          setProducts((prev) => {
            const withoutDup = prev.filter((p) => p.id !== savedProductId);
            return [...withoutDup, partialProduct].sort(
              (a, b) => a.displayOrder - b.displayOrder
            );
          });
          setIsCreating(false);
          setEditingProduct(partialProduct);
          revokeQueuedPreviews(queuedImages);
          setQueuedImages([]);
          setUploadProgress(null);

          throw new Error(
            uploadErr instanceof Error
              ? `Product saved, but image upload failed: ${uploadErr.message}. You can retry uploading below.`
              : 'Product saved, but one or more image uploads failed.'
          );
        }

        const primaryUrl =
          uploadedImages.find((img) => img.isPrimary)?.publicUrl ||
          uploadedImages[0]?.publicUrl ||
          FALLBACK_PLACEHOLDER_IMG;

        normalizedProduct = {
          ...normalizedProduct,
          images: uploadedImages,
          primaryImage: primaryUrl,
        };
      }

      setProducts((prev) => {
        const exists = prev.some((p) => p.id === normalizedProduct.id);
        const updated = exists
          ? prev.map((p) => (p.id === normalizedProduct.id ? normalizedProduct : p))
          : [...prev, normalizedProduct];
        return updated.sort((a, b) => a.displayOrder - b.displayOrder);
      });

      setSaveMessage({
        type: 'success',
        text: isCreating
          ? 'New product and uploaded images saved successfully!'
          : 'Product & confirmed packaging updated successfully!',
      });

      setTimeout(() => {
        revokeQueuedPreviews(queuedImages);
        setQueuedImages([]);
        setUploadProgress(null);
        setEditingProduct(null);
        setIsCreating(false);
      }, 1000);
    } catch (err: unknown) {
      setUploadProgress(null);
      setSaveMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save error occurred',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDeleteProduct = async () => {
    if (!productToDelete) return;
    setIsDeletingProduct(true);
    setTableNotice(null);

    try {
      const res = await fetch(
        `/api/admin/products?id=${encodeURIComponent(productToDelete.id)}`,
        { method: 'DELETE' }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || 'Failed to delete product.');
      }

      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      setTableNotice({
        type: 'success',
        text: `"${productToDelete.name}" has been deleted from the catalog.`,
      });
      setProductToDelete(null);
    } catch (err: unknown) {
      setTableNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Delete operation failed.',
      });
      setProductToDelete(null);
    } finally {
      setIsDeletingProduct(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
            Products &amp; Packaging Catalog
          </h1>
          <p className="text-xs sm:text-sm text-[#475569]">
            Add new food ingredient lines, update packaging specifications, and upload or swap product photos stored on cPanel disk.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B2149] text-[#FBB040] text-xs font-bold hover:bg-[#14356B] active:scale-[0.985] transition-all shadow-2xs cursor-pointer"
          >
            <PlusIcon className="w-4 h-4" />
            <span>Add Product</span>
          </button>

          <Link
            href="/admin/assets"
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FBB040] text-[#0B2149] text-xs font-bold hover:bg-[#F59E0B] active:scale-[0.985] transition-all"
          >
            <UploadCloudIcon className="w-4 h-4" />
            <span>cPanel Asset Hub</span>
          </Link>
        </div>
      </div>

      {!isDatabaseConfigured && (
        <div className="p-3.5 rounded-xl bg-[#EEF4FF] border border-[#BFDBFE] text-[#0B2149] text-xs flex items-start gap-2.5">
          <InfoIcon className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">Local Fallback Catalog Mode:</span> Supabase database credentials in <code className="font-mono">.env</code> are placeholders right now. You can preview the catalog editor and test image queuing; configure valid Supabase environment variables to persist products and save uploaded files to PostgreSQL + cPanel disk.
          </div>
        </div>
      )}

      {tableNotice && (
        <div
          className={`animate-modal-pop p-3.5 rounded-xl text-xs flex items-center gap-2 border ${
            tableNotice.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-800'
          }`}
        >
          {tableNotice.type === 'success' ? (
            <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0 animate-check-pop" />
          ) : (
            <AlertCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{tableNotice.text}</span>
        </div>
      )}

      {/* Products Table Card */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F8FAFC] text-[#0B2149] font-bold border-b border-[#E2E8F0] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-5">Product &amp; Visual</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Confirmed Packaging</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] text-[#475569]">
              {products.map((prod) => {
                const isBakingPowder = prod.slug.startsWith('baking-powder');

                return (
                  <tr key={prod.id} className="hover:bg-[#EEF4FF]/40 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-4">
                        <div className="relative w-12 h-16 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-1 shrink-0 flex items-center justify-center">
                          <Image
                            src={prod.primaryImage || FALLBACK_PLACEHOLDER_IMG}
                            alt={prod.name}
                            fill
                            className="object-contain"
                            sizes="48px"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-serif text-base font-bold text-[#0B2149]">
                              {prod.name}
                            </span>
                            {isBakingPowder && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold bg-[#0B2149] text-[#FBB040]">
                                {prod.slug === 'baking-powder-15g'
                                  ? '15g Special'
                                  : prod.slug === 'baking-powder-100g'
                                    ? '100g Box'
                                    : prod.slug === 'baking-powder-500g'
                                      ? '500g Box'
                                      : 'Baking Powder'}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-[#64748B] font-mono">
                              /products/{prod.slug}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#F1F5F9] text-[#475569] font-semibold">
                              {prod.images.length}{' '}
                              {prod.images.length === 1 ? 'image' : 'images'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4 font-medium text-[#0B2149]">
                      {prod.categoryName}
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-wrap gap-1 max-w-xs">
                        {prod.packagingOptions.map((pk, idx) => (
                          <span
                            key={pk.id || idx}
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                              pk.size.includes('100 g')
                                ? 'bg-[#0B2149] text-[#FBB040]'
                                : 'bg-[#EEF4FF] text-[#0B2149]'
                            }`}
                          >
                            {pk.formatName} ({pk.size})
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                            prod.isPublished
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-gray-100 text-gray-600 border border-gray-200'
                          }`}
                        >
                          {prod.isPublished ? 'PUBLISHED' : 'DRAFT'}
                        </span>
                        {prod.isFeatured && (
                          <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFF7ED] text-[#D94E1B] border border-[#FED7AA]">
                            FEATURED
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/products/${prod.slug}`}
                          target="_blank"
                          className="group p-1.5 rounded text-[#64748B] hover:text-[#0B2149] hover:bg-[#EEF4FF]"
                          title="View on public site"
                        >
                          <ExternalLinkIcon className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleEdit(prod)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#0B2149] text-[#F8FAFC] text-xs font-semibold hover:bg-[#14356B] active:scale-95 transition-all cursor-pointer"
                        >
                          <EditPencilIcon className="w-3.5 h-3.5 text-[#FBB040]" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setProductToDelete(prod)}
                          className="p-1.5 rounded text-red-600 hover:bg-red-50 active:scale-95 transition-all cursor-pointer"
                          title="Delete product"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-[#071633]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="animate-modal-pop bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl my-6">
            <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC] rounded-t-2xl">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#0B2149]">
                  {isCreating
                    ? 'Add New Product'
                    : `Edit Product: ${editingProduct.name}`}
                </h3>
                <p className="text-xs text-[#64748B]">
                  {isCreating
                    ? 'Create a catalog item in Supabase PostgreSQL and upload its product images to cPanel storage.'
                    : 'Update product copy, packaging options, and swap or add cPanel product images.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                aria-label="Close product modal"
                className="p-2 rounded-lg text-[#64748B] hover:text-[#0B2149] hover:bg-[#EEF4FF] active:scale-95 transition-all cursor-pointer"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSaveProduct}
              className="p-6 overflow-y-auto space-y-6 flex-1"
            >
              {saveMessage && (
                <div
                  className={`animate-modal-pop p-3.5 rounded-lg text-xs flex items-center gap-2 ${
                    saveMessage.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {saveMessage.type === 'success' ? (
                    <CheckIcon className="w-4 h-4 text-emerald-600 shrink-0 animate-check-pop" />
                  ) : (
                    <AlertCircleIcon className="w-4 h-4 text-red-600 shrink-0" />
                  )}
                  <span>{saveMessage.text}</span>
                </div>
              )}

              {/* Primary Identity Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => handleProductNameChange(e.target.value)}
                    placeholder="e.g. SUM Vanilla Sugar"
                    className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                    URL Slug *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setEditingProduct({
                        ...editingProduct,
                        slug: e.target.value,
                      });
                    }}
                    placeholder="e.g. vanilla-sugar"
                    className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A] font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                    Category *
                  </label>
                  <select
                    required
                    value={editingProduct.categoryId || ''}
                    onChange={(e) => handleCategoryChange(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] bg-white text-xs text-[#0F172A]"
                  >
                    <option value="" disabled>
                      Select category...
                    </option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={editingProduct.displayOrder}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        displayOrder: Number.parseInt(e.target.value || '0', 10) || 0,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                  Short Summary *
                </label>
                <input
                  type="text"
                  required
                  value={editingProduct.shortDescription}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      shortDescription: e.target.value,
                    })
                  }
                  placeholder="Concise one-sentence summary shown on catalog cards..."
                  className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                  Full Application Description *
                </label>
                <textarea
                  rows={4}
                  required
                  value={editingProduct.fullDescription}
                  onChange={(e) =>
                    setEditingProduct({
                      ...editingProduct,
                      fullDescription: e.target.value,
                    })
                  }
                  placeholder="Detailed product overview, ingredients, usage instructions, and bakery applications..."
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A] resize-y"
                />
              </div>

              {/* Inline Product Image Uploader & Gallery Editor */}
              <ProductImageGalleryEditor
                mode={isCreating ? 'create' : 'edit'}
                productId={editingProduct.id || undefined}
                productName={editingProduct.name}
                images={editingProduct.images}
                queuedImages={queuedImages}
                batchProgress={uploadProgress}
                onImagesChange={handleInlineGalleryChange}
                onQueuedImagesChange={setQueuedImages}
              />

              {/* Packaging Formats Manager */}
              <div className="border-t border-[#E2E8F0] pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                      Packaging Formats &amp; Package Sizes
                    </h4>
                    <p className="text-[11px] text-[#64748B]">
                      Manage confirmed pack weights and carton/sachet options for this product.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddPackagingRow}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#0B2149] text-[#FBB040] text-xs font-semibold active:scale-95 transition-transform cursor-pointer"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                    <span>Add Format</span>
                  </button>
                </div>

                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-[#475569] mb-1">
                    Packaging Summary Line (optional)
                  </label>
                  <input
                    type="text"
                    value={editingProduct.packagingFormatsSummary || ''}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        packagingFormatsSummary: e.target.value,
                      })
                    }
                    placeholder="e.g. Available in 15 g Special sachets, 100 g boxes, and 500 g wholesale packs."
                    className="w-full px-3 py-1.5 rounded border border-[#CBD5E1] text-xs text-[#0F172A]"
                  />
                </div>

                <div className="space-y-3">
                  {packagingList.map((row, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                    >
                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-bold text-[#0B2149] mb-1">
                          Format Name
                        </label>
                        <input
                          type="text"
                          value={row.formatName}
                          onChange={(e) =>
                            handlePackagingChange(idx, 'formatName', e.target.value)
                          }
                          placeholder="e.g. Commercial Pouch"
                          className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-3">
                        <label className="block text-[10px] font-bold text-[#0B2149] mb-1">
                          Size
                        </label>
                        <input
                          type="text"
                          value={row.size}
                          onChange={(e) =>
                            handlePackagingChange(idx, 'size', e.target.value)
                          }
                          placeholder="e.g. 500 g"
                          className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-4">
                        <label className="block text-[10px] font-bold text-[#0B2149] mb-1">
                          Net Weight / Details
                        </label>
                        <input
                          type="text"
                          value={row.netWeight}
                          onChange={(e) =>
                            handlePackagingChange(idx, 'netWeight', e.target.value)
                          }
                          placeholder="e.g. 500 g net"
                          className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-1 text-right pt-4 sm:pt-0">
                        <button
                          type="button"
                          onClick={() => handleRemovePackagingRow(idx)}
                          className="p-1 text-red-600 hover:text-red-800 active:scale-95 cursor-pointer"
                          title="Remove format"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Key Features & Storage */}
              <div className="border-t border-[#E2E8F0] pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                    Key Features (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={featuresText}
                    onChange={(e) => setFeaturesText(e.target.value)}
                    placeholder="Manufactured in Addis Ababa, Ethiopia&#10;Consistent food-grade purity"
                    className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A] resize-y"
                  />
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                      Storage Instructions
                    </label>
                    <input
                      type="text"
                      value={editingProduct.storageInstructions || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          storageInstructions: e.target.value,
                        })
                      }
                      placeholder="Store in a cool, dry place."
                      className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                      SEO Title (optional)
                    </label>
                    <input
                      type="text"
                      value={editingProduct.seoTitle || ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          seoTitle: e.target.value,
                        })
                      }
                      placeholder="Custom search engine title"
                      className="w-full px-3 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A]"
                    />
                  </div>
                </div>
              </div>

              {/* Technical Specifications */}
              <div className="border-t border-[#E2E8F0] pt-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2149]">
                    Technical Specifications
                  </h4>
                  <button
                    type="button"
                    onClick={handleAddSpecRow}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#EEF4FF] text-[#0B2149] text-xs font-semibold hover:bg-[#DBEAFE] active:scale-95 cursor-pointer"
                  >
                    <PlusIcon className="w-3.5 h-3.5" />
                    <span>Add Spec</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {specsList.map((spec, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={spec.key}
                        onChange={(e) => handleSpecChange(idx, 'key', e.target.value)}
                        placeholder="Label (e.g. Barcode)"
                        className="col-span-5 px-2.5 py-1.5 rounded border border-[#CBD5E1] text-xs"
                      />
                      <input
                        type="text"
                        value={spec.value}
                        onChange={(e) => handleSpecChange(idx, 'value', e.target.value)}
                        placeholder="Value (e.g. 6 44197 79134 3)"
                        className="col-span-6 px-2.5 py-1.5 rounded border border-[#CBD5E1] text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSpecRow(idx)}
                        className="col-span-1 flex justify-center p-1 text-red-600 hover:text-red-800 active:scale-95 cursor-pointer"
                        title="Remove specification"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Toggles */}
              <div className="border-t border-[#E2E8F0] pt-4 flex flex-wrap items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#0B2149]">
                  <input
                    type="checkbox"
                    checked={editingProduct.isPublished}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isPublished: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded text-[#0B2149]"
                  />
                  <span>Published on Public Website</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-[#0B2149]">
                  <input
                    type="checkbox"
                    checked={editingProduct.isFeatured}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        isFeatured: e.target.checked,
                      })
                    }
                    className="w-4 h-4 rounded text-[#0B2149]"
                  />
                  <span>Featured Product Spotlight</span>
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

              {/* Modal Buttons */}
              <div className="border-t border-[#E2E8F0] pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 rounded-md border border-[#CBD5E1] text-xs font-semibold text-[#475569]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2 rounded-md bg-[#0B2149] text-[#F8FAFC] text-xs font-bold hover:bg-[#14356B] active:scale-[0.985] disabled:opacity-60 cursor-pointer transition-all"
                >
                  {isSaving && (
                    <SpinnerIcon className="w-4 h-4 text-[#FBB040]" />
                  )}
                  <span>
                    {isCreating
                      ? 'Create Product & Upload Images'
                      : 'Save Product Changes'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 bg-[#071633]/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="animate-modal-pop bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
            <h3 className="font-serif text-lg font-bold text-[#0B2149]">
              Delete Product?
            </h3>
            <p className="text-xs text-[#475569] leading-relaxed">
              Are you sure you want to remove <strong className="text-[#0B2149]">{productToDelete.name}</strong>? Its Supabase record, packaging options, and unreferenced product images on cPanel storage will be removed.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isDeletingProduct}
                onClick={() => setProductToDelete(null)}
                className="px-4 py-2 rounded-md border border-[#CBD5E1] text-xs font-semibold text-[#475569]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeletingProduct}
                onClick={handleConfirmDeleteProduct}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-red-600 text-white text-xs font-bold hover:bg-red-700 active:scale-[0.985] disabled:opacity-60 cursor-pointer transition-all"
              >
                {isDeletingProduct && <SpinnerIcon className="w-3.5 h-3.5" />}
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
