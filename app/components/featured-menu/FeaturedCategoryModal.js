"use client";

import { useState, useEffect } from "react";
import { Save, X, Loader2 } from "lucide-react";
import { useApi } from "@/hook/useApi";
import { alert } from "@/lib/alert";
import FeaturedDishEditor from "./FeaturedDishEditor";

export default function FeaturedCategoryModal({
  editingId,
  initialForm,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(initialForm);
  const [regularDishes, setRegularDishes] = useState([]);
  const { request: saveRequest, isLoading: saving } = useApi();
  const { request: fetchDishesRequest } = useApi();

  useEffect(() => {
    fetchDishesRequest({ url: "/menu/regular", method: "GET" })
      .then((res) => setRegularDishes(res?.data || []))
      .catch(() => setRegularDishes([]));
  }, [fetchDishesRequest]);

  const handleNameEnChange = (val) => {
    setForm((prev) => {
      const prevAutoSlug = prev.nameEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      const shouldAutoSlug =
        !editingId && (!prev.slug || prev.slug === prevAutoSlug);

      return {
        ...prev,
        nameEn: val,
        ...(shouldAutoSlug && {
          slug: val
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        }),
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const validItems = form.items
        .filter((it) => it.nameEn.trim() || it.nameFi.trim())
        .map((it, idx) => ({
          regularMenuId: it.regularMenuId || null,
          nameEn: it.nameEn,
          nameFi: it.nameFi,
          descEn: it.descEn || "",
          descFi: it.descFi || "",
          price: Number(it.price) || 0,
          featured: Boolean(it.featured),
          sortOrder: idx + 1,
        }));

      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder) || 1,
        items: validItems,
      };

      await saveRequest({
        url: editingId ? `/menu/featured/${editingId}` : "/menu/featured",
        method: editingId ? "PUT" : "POST",
        data: payload,
      });

      onSaved();
    } catch (err) {
      alert.error(
        "Save Failed",
        err?.response?.data?.error || "Failed to save featured category.",
      );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-3 backdrop-blur-xs sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-6 py-4">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">
              Homepage Menu Highlights
            </span>
            <h2 className="text-xl font-bold text-stone-900">
              {editingId ? "Edit Category Panel" : "New Category Panel"}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-stone-200 bg-white text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Category Details Box */}
          <div className="space-y-4 rounded-xl border border-stone-200 bg-stone-50/70 p-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-700">
                  Category Heading (EN) *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Starters"
                  value={form.nameEn}
                  onChange={(e) => handleNameEnChange(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-700">
                  Category Heading (FI) *
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Alkuruoat"
                  value={form.nameFi}
                  onChange={(e) => setForm({ ...form, nameFi: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-stone-700">
                  Slug ID *
                </label>
                <input
                  required
                  type="text"
                  placeholder="starters"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-xs text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-700">
                  Column Order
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

              <div className="flex items-end">
                <label className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                  <span className="text-xs font-medium text-stone-800">
                    Visible on Homepage
                  </span>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                    className="h-4 w-4 accent-amber-600"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Dishes Editor */}
          <FeaturedDishEditor
            items={form.items}
            regularDishes={regularDishes}
            onChange={(updatedItems) =>
              setForm((prev) => ({ ...prev, items: updatedItems }))
            }
          />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-stone-200 bg-stone-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving Panel..." : "Save Category Panel"}
          </button>
        </div>
      </form>
    </div>
  );
}