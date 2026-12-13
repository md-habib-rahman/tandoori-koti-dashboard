"use client";

import { useState } from "react";
import {
  Plus,
  Star,
  ArrowUp,
  ArrowDown,
  Trash2,
  UtensilsCrossed,
  Link2,
  Unlink,
} from "lucide-react";
import { createEmptyFeaturedDish } from "./featuredMenuMappers";
import RegularMenuPickerModal from "../showcase/RegularMenuPickerModal";

export default function FeaturedDishEditor({ items, onChange }) {
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleSelectFromRegular = (pickedDish) => {
    const normalizedDish = {
      regularMenuId: pickedDish.regularMenuId || pickedDish.id || null,
      imageUrl: pickedDish.imageUrl || null,
      nameEn: pickedDish.nameEn || "",
      nameFi: pickedDish.nameFi || "",
      descEn: pickedDish.descEn ?? pickedDish.preparationEn ?? "",
      descFi: pickedDish.descFi ?? pickedDish.preparationFi ?? "",
      price: pickedDish.price ?? "",
      featured: Boolean(pickedDish.featured),
    };

    const emptyIdx = items.findIndex(
      (it) => !it.nameEn.trim() && !it.nameFi.trim(),
    );

    if (emptyIdx !== -1) {
      const updated = [...items];
      updated[emptyIdx] = {
        ...normalizedDish,
        sortOrder: emptyIdx + 1,
      };
      onChange(updated);
    } else {
      onChange([
        ...items,
        {
          ...normalizedDish,
          sortOrder: items.length + 1,
        },
      ]);
    }
  };

  const updateField = (index, field, value) => {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    onChange(updated);
  };

  const unlinkDish = (index) => {
    const updated = [...items];
    updated[index] = {
      ...updated[index],
      regularMenuId: null,
      imageUrl: null,
    };
    onChange(updated);
  };

  const moveItem = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const updated = [...items];
    [updated[index], updated[target]] = [updated[target], updated[index]];
    onChange(updated.map((it, idx) => ({ ...it, sortOrder: idx + 1 })));
  };

  const addSlot = () => {
    onChange([...items, createEmptyFeaturedDish(items.length)]);
  };

  const removeSlot = (index) => {
    onChange(
      items
        .filter((_, idx) => idx !== index)
        .map((it, idx) => ({ ...it, sortOrder: idx + 1 })),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
        <div>
          <h3 className="text-lg font-bold text-stone-900">
            Featured Dishes ({items.length})
          </h3>
          <p className="text-xs text-stone-500">
            Recommended: 4 dishes per homepage panel. Pick from menu to attach
            dish photos &amp; details automatically.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-amber-700"
          >
            <UtensilsCrossed className="h-3.5 w-3.5" />
            Pick from Menu
          </button>

          <button
            type="button"
            onClick={addSlot}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            <Plus className="h-3.5 w-3.5" />
            Blank Row
          </button>
        </div>
      </div>

      <div className="space-y-3.5">
        {items.map((item, idx) => (
          <div
            key={idx}
            className={`rounded-xl border p-4 transition ${
              item.featured
                ? "border-amber-300 bg-amber-50/40"
                : "border-stone-200 bg-stone-50/60"
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.nameEn || item.nameFi || "Dish"}
                    className="h-8 w-8 rounded-lg border border-stone-200 object-cover"
                  />
                ) : (
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-amber-100 text-xs font-bold text-amber-800">
                    {idx + 1}
                  </span>
                )}

                <span className="text-xs font-semibold text-stone-700">
                  {item.nameEn || item.nameFi || "Untitled Dish"}
                </span>

                {item.regularMenuId && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    <Link2 className="h-2.5 w-2.5" />
                    Linked to Menu
                    <button
                      type="button"
                      onClick={() => unlinkDish(idx)}
                      title="Unlink dish photo & story"
                      className="ml-0.5 text-emerald-700 hover:text-rose-600"
                    >
                      <Unlink className="h-2.5 w-2.5" />
                    </button>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateField(idx, "featured", !item.featured)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    item.featured
                      ? "border-amber-500 bg-amber-500 text-white"
                      : "border-stone-300 bg-white text-stone-600 hover:border-amber-400"
                  }`}
                >
                  <Star
                    className={`h-3 w-3 ${item.featured ? "fill-white" : ""}`}
                  />
                  Favourite
                </button>

                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveItem(idx, -1)}
                  title="Move up"
                  className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-35"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() => moveItem(idx, 1)}
                  title="Move down"
                  className="rounded-lg border border-stone-200 bg-white p-1.5 text-stone-600 hover:bg-stone-100 disabled:opacity-35"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>

                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeSlot(idx)}
                    title="Remove dish"
                    className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <div className="sm:col-span-5">
                <label className="mb-1 block text-[11px] font-medium text-stone-600">
                  Name (EN)
                </label>
                <input
                  type="text"
                  placeholder="English dish name"
                  value={item.nameEn}
                  onChange={(e) => updateField(idx, "nameEn", e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="mb-1 block text-[11px] font-medium text-stone-600">
                  Name (FI)
                </label>
                <input
                  type="text"
                  placeholder="Finnish dish name"
                  value={item.nameFi}
                  onChange={(e) => updateField(idx, "nameFi", e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-[11px] font-medium text-stone-600">
                  Price (€)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={item.price}
                  onChange={(e) => updateField(idx, "price", e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-xs font-semibold text-amber-700 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-6">
                <label className="mb-1 block text-[11px] font-medium text-stone-600">
                  Description (EN)
                </label>
                <input
                  type="text"
                  placeholder="Short description in English..."
                  value={item.descEn}
                  onChange={(e) => updateField(idx, "descEn", e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-6">
                <label className="mb-1 block text-[11px] font-medium text-stone-600">
                  Description (FI)
                </label>
                <input
                  type="text"
                  placeholder="Lyhyt kuvaus suomeksi..."
                  value={item.descFi}
                  onChange={(e) => updateField(idx, "descFi", e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {pickerOpen && (
        <RegularMenuPickerModal
          existingNames={items.map((it) => it.nameEn || it.nameFi)}
          onSelectDish={handleSelectFromRegular}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}
