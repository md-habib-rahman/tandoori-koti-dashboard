"use client";

import { useState, useMemo } from "react";
import { Save, X, Loader2, Search, Check } from "lucide-react";
import { useApi } from "@/hook/useApi";
import { alert } from "@/lib/alert";

export default function BuffetSetEditorModal({
  editingId,
  initialForm,
  regularDishes = [],
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(initialForm);
  const isWeekend = form.type === "WEEKEND_SPECIAL";

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  const { request: saveRequest, isLoading: saving } = useApi();

  const categories = useMemo(() => {
    const set = new Set(regularDishes.map((d) => d.categoryEn).filter(Boolean));
    return ["ALL", ...Array.from(set)];
  }, [regularDishes]);

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return regularDishes.filter((dish) => {
      if (selectedCategory !== "ALL" && dish.categoryEn !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        dish.nameEn?.toLowerCase().includes(q) ||
        dish.nameFi?.toLowerCase().includes(q) ||
        dish.categoryEn?.toLowerCase().includes(q)
      );
    });
  }, [regularDishes, searchQuery, selectedCategory]);

  const toggleDish = (dishId) => {
    setForm((prev) => {
      const exists = prev.dishIds.includes(dishId);
      return {
        ...prev,
        dishIds: exists
          ? prev.dishIds.filter((id) => id !== dishId)
          : [...prev.dishIds, dishId],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await saveRequest({
        url: editingId ? `/menu/buffet-sets/${editingId}` : "/menu/buffet-sets",
        method: editingId ? "PUT" : "POST",
        data: {
          ...form,
          rotationOrder: Number(form.rotationOrder) || 1,
        },
      });
      onSaved();
    } catch (err) {
      alert.error(
        "Save Failed",
        err?.response?.data?.error || "Could not save buffet set.",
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
              {isWeekend
                ? "Sunday Special Buffet"
                : "Monday – Saturday Rotating Set"}
            </span>
            <h2 className="font-serif text-xl font-bold text-stone-900">
              {editingId ? `Edit ${form.nameEn}` : "Create Buffet Set"}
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

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Set Metadata */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-stone-200 bg-stone-50/70 p-4 sm:grid-cols-12">
            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-medium text-stone-700">
                Set Name (EN) *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Set 1"
                value={form.nameEn}
                onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-4">
              <label className="mb-1 block text-xs font-medium text-stone-700">
                Set Name (FI) *
              </label>
              <input
                required
                type="text"
                placeholder="e.g. Setti 1"
                value={form.nameFi}
                onChange={(e) => setForm({ ...form, nameFi: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-amber-600 focus:outline-none"
              />
            </div>

            {!isWeekend && (
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-stone-700">
                  Sequence #
                </label>
                <input
                  type="number"
                  min="1"
                  value={form.rotationOrder}
                  onChange={(e) =>
                    setForm({ ...form, rotationOrder: e.target.value })
                  }
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-900 focus:border-amber-600 focus:outline-none"
                />
              </div>
            )}

            <div
              className={`flex items-end ${
                isWeekend ? "sm:col-span-4" : "sm:col-span-2"
              }`}
            >
              <label className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2">
                <span className="text-xs font-semibold text-stone-800">
                  Active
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

          {/* Dish Picker Header */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold tracking-wider text-stone-700 uppercase">
                Select Dishes for This Set ({form.dishIds.length} Selected)
              </span>
              {form.dishIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, dishIds: [] })}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Dish Search & Category Filter */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search dishes by name or category..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2 pr-4 pl-9 text-xs text-stone-900 focus:border-amber-600 focus:bg-white focus:outline-none"
                />
              </div>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 focus:border-amber-600 focus:bg-white focus:outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "ALL" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Dish Selection Grid */}
            <div className="grid max-h-80 grid-cols-1 gap-2.5 overflow-y-auto rounded-xl border border-stone-200 bg-stone-50/50 p-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredDishes.map((dish) => {
                const selected = form.dishIds.includes(dish.id);
                return (
                  <button
                    key={dish.id}
                    type="button"
                    onClick={() => toggleDish(dish.id)}
                    className={`flex items-start justify-between gap-2 rounded-xl border p-3 text-left transition ${
                      selected
                        ? "border-amber-500 bg-amber-50/80 shadow-2xs"
                        : "border-stone-200 bg-white hover:border-amber-300"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-serif text-sm font-bold text-stone-900">
                        {dish.nameEn}
                      </p>
                      <p className="truncate text-[11px] text-stone-500">
                        {dish.nameFi} · {dish.categoryEn}
                      </p>
                    </div>

                    <span
                      className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border ${
                        selected
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-stone-300 bg-stone-50"
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-stone-200 bg-stone-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2 text-xs font-bold text-white shadow-xs hover:bg-amber-700 disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Saving Set..." : "Save Buffet Set"}
          </button>
        </div>
      </form>
    </div>
  );
}
