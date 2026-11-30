'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Sparkles,
  ExternalLink,
  Loader2,
  AlertCircle,
  Upload,
} from 'lucide-react';
import { ProductDto } from '@/lib/services/products';

interface ProductManagerProps {
  initialProducts: ProductDto[];
}

export function ProductManagerClient({ initialProducts }: ProductManagerProps) {
  const [products, setProducts] = useState<ProductDto[]>(initialProducts);
  const [editingProduct, setEditingProduct] = useState<ProductDto | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Packaging form fields inside editor
  const [packagingList, setPackagingList] = useState<
    Array<{ formatName: string; size: string; netWeight: string; description: string }>
  >([]);

  const handleEdit = (prod: ProductDto) => {
    setEditingProduct(prod);
    setPackagingList(
      prod.packagingOptions.map((pk) => ({
        formatName: pk.formatName,
        size: pk.size,
        netWeight: pk.netWeight || '',
        description: pk.description || '',
      }))
    );
    setSaveMessage(null);
  };

  const handleAddPackagingRow = () => {
    setPackagingList((prev) => [
      ...prev,
      { formatName: 'New Format', size: 'Standard Size', netWeight: '', description: '' },
    ]);
  };

  const handleRemovePackagingRow = (index: number) => {
    setPackagingList((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePackagingChange = (
    index: number,
    field: 'formatName' | 'size' | 'netWeight' | 'description',
    val: string
  ) => {
    setPackagingList((prev) => {
      const copy = [...prev];
      copy[index][field] = val;
      return copy;
    });
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const payload = {
        id: editingProduct.id,
        name: editingProduct.name,
        slug: editingProduct.slug,
        short_description: editingProduct.shortDescription,
        full_description: editingProduct.fullDescription,
        is_published: editingProduct.isPublished,
        is_featured: editingProduct.isFeatured,
        display_order: editingProduct.displayOrder,
        seo_title: editingProduct.seoTitle,
        seo_description: editingProduct.seoDescription,
        packaging_options: packagingList.map((pk, idx) => ({
          format_name: pk.formatName,
          size: pk.size,
          net_weight: pk.netWeight,
          description: pk.description,
          display_order: idx + 1,
          is_available: true,
        })),
      };

      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update product.');
      }

      // Update local state
      setProducts((prev) =>
        prev.map((p) =>
          p.id === editingProduct.id
            ? {
                ...editingProduct,
                packagingOptions: packagingList.map((pk, idx) => ({
                  id: `pk-${idx}`,
                  formatName: pk.formatName,
                  size: pk.size,
                  netWeight: pk.netWeight,
                  description: pk.description,
                  isAvailable: true,
                  displayOrder: idx + 1,
                })),
              }
            : p
        )
      );

      setSaveMessage({ type: 'success', text: 'Product & confirmed packaging saved successfully!' });
      setTimeout(() => setEditingProduct(null), 1200);
    } catch (err: unknown) {
      setSaveMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Save error occurred',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#0B2149]">
            Products &amp; Packaging Catalog
          </h1>
          <p className="text-xs sm:text-sm text-[#475569]">
            Manage product specifications, packaging formats (e.g., 15g sachets, 100g/500g boxes, 500g pouches), and cPanel image assets.
          </p>
        </div>

        <Link
          href="/admin/assets"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FBB040] text-[#0B2149] text-xs font-bold hover:bg-[#F59E0B] transition-colors shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>cPanel Image Uploader</span>
        </Link>
      </div>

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
                const isBakingPowder = prod.slug === 'baking-powder';

                return (
                  <tr key={prod.id} className="hover:bg-[#EEF4FF]/40 transition-colors">
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-4">
                        <div className="relative w-12 h-16 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md p-1 shrink-0 flex items-center justify-center">
                          <Image
                            src={prod.primaryImage}
                            alt={prod.name}
                            fill
                            className="object-contain"
                            sizes="48px"
                          />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-serif text-base font-bold text-[#0B2149]">
                              {prod.name}
                            </span>
                            {isBakingPowder && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold bg-[#0B2149] text-[#FBB040]">
                                15g • 100g • 500g
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#64748B] font-mono">
                            /products/{prod.slug}
                          </span>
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
                            key={idx}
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
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                          prod.isPublished
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-gray-100 text-gray-600 border border-gray-200'
                        }`}
                      >
                        {prod.isPublished ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/products/${prod.slug}`}
                          target="_blank"
                          className="p-1.5 rounded text-[#64748B] hover:text-[#0B2149] hover:bg-[#EEF4FF]"
                          title="View on public site"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleEdit(prod)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-[#0B2149] text-[#F8FAFC] text-xs font-semibold hover:bg-[#14356B] transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-[#FBB040]" />
                          <span>Edit</span>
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

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-[#071633]/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-[#E2E8F0] rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl my-8">
            <div className="p-6 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC] rounded-t-2xl">
              <div>
                <h3 className="font-serif text-xl font-bold text-[#0B2149]">
                  Edit Product: {editingProduct.name}
                </h3>
                <p className="text-xs text-[#64748B]">
                  Changes are synchronized to Supabase PostgreSQL database
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-2 rounded-lg text-[#64748B] hover:text-[#0B2149] hover:bg-[#EEF4FF]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 overflow-y-auto space-y-6 flex-1">
              {saveMessage && (
                <div
                  className={`p-3.5 rounded-lg text-xs flex items-center gap-2 ${
                    saveMessage.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                      : 'bg-red-50 border border-red-200 text-red-800'
                  }`}
                >
                  {saveMessage.type === 'success' ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-red-600" />
                  )}
                  <span>{saveMessage.text}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                    Product Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, name: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProduct.slug}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, slug: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A] font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                  Short Summary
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
                  className="w-full px-3.5 py-2 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0B2149] mb-1.5">
                  Full Application Description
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
                  className="w-full px-3.5 py-2.5 rounded-md border border-[#CBD5E1] text-xs text-[#0F172A] resize-y"
                />
              </div>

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
                    className="inline-flex items-center gap-1 px-3 py-1 rounded bg-[#0B2149] text-[#FBB040] text-xs font-semibold"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Format</span>
                  </button>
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
                          placeholder="e.g. Plastic Packaging (Pouch)"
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
                          placeholder="e.g. 100 g or Carton"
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
                          placeholder="e.g. 100 g net"
                          className="w-full px-2.5 py-1.5 rounded border border-[#CBD5E1] bg-white text-xs"
                        />
                      </div>

                      <div className="sm:col-span-1 text-right pt-4 sm:pt-0">
                        <button
                          type="button"
                          onClick={() => handleRemovePackagingRow(idx)}
                          className="p-1 text-red-600 hover:text-red-800"
                          title="Remove format"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Status Toggles */}
              <div className="border-t border-[#E2E8F0] pt-4 flex items-center gap-6">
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

              {/* Modal Buttons */}
              <div className="border-t border-[#E2E8F0] pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 rounded-md border border-[#CBD5E1] text-xs font-semibold text-[#475569]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2 rounded-md bg-[#0B2149] text-[#F8FAFC] text-xs font-bold hover:bg-[#14356B]"
                >
                  {isSaving && <Loader2 className="w-4 h-4 animate-spin text-[#FBB040]" />}
                  <span>Save Product to Supabase</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

