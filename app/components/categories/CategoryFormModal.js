"use client";

import { useState } from "react";
import { Save, X, Loader2 } from "lucide-react";
import { useApi } from "@/hook/useApi";
import { alert } from "@/lib/alert";

const toSlug = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export default function CategoryFormModal({
  editingCategory,
  nextOrder = 1,
  onClose,
  onSaved,
}) {
  const isEditing = Boolean(editingCategory);
  const { request: saveRequest, isLoading: saving } = useApi();

  const [form, setForm] = useState({
    nameEn: editingCategory?.nameEn || "",
    nameFi: editingCategory?.nameFi || "",
    slug: editingCategory?.slug || "",
    sortOrder: editingCategory?.sortOrder ?? nextOrder,
    isActive: editingCategory ? Boolean(editingCategory.isActive) : true,
  });

  const handleNameEnChange = (val) => {
    setForm((prev) => {
      const shouldAutoSlug =
        !isEditing && (!prev.slug || prev.slug === toSlug(prev.nameEn));
      return {
        ...prev,
        nameEn: val,
        ...(shouldAutoSlug && { slug: toSlug(val) }),
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveRequest({
        url: isEditing
          ? `/menu/categories/${editingCategory.id}`
          : "/menu/categories",
        method: isEditing ? "PUT" : "POST",
        data: {
          ...form,
          sortOrder: Number(form.sortOrder) || 1,
        },
      });
      onSaved();
    } catch (err) {
      alert.error(
        "Save Failed",
        err?.response?.data?.error || "Could not save category.",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-6 py-4">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">
              À La Carte Menu Taxonomy
            </span>
            <h2 className="font-serif text-xl font-bold text-stone-900">
              {isEditing ? "Edit Menu Category" : "New Menu Category"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 bg-white text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-stone-700">
                Category Name (EN) *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Tandoori Dishes"
                value={form.nameEn}
                onChange={(e) => handleNameEnChange(e.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-700">
                Category Name (FI) *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Tandooriannokset"
                value={form.nameFi}
                onChange={(e) => setForm({ ...form, nameFi: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1 block text-xs font-medium text-stone-700">
                Slug ID *
              </label>
              <input
                required
                type="text"
                placeholder="tandoori-dishes"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-xs text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-stone-700">
                Display Order
              </label>
              <input
                type="number"
                min="1"
                value={form.sortOrder}
                onChange={(e) =>
                  setForm({ ...form, sortOrder: e.target.value })
                }
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-stone-50/70 px-3.5 py-2.5">
            <span className="text-xs font-medium text-stone-800">
              Active (available in dish forms & storefront)
            </span>
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="h-4 w-4 accent-amber-600"
            />
          </label>

          {isEditing && editingCategory.dishCount > 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Renaming this category will automatically update{" "}
              <strong>{editingCategory.dishCount}</strong> linked dish(es).
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-stone-200 bg-stone-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving..." : "Save Category"}
          </button>
        </div>
      </form>
    </div>
  );
}
