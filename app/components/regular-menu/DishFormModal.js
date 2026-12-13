"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { X, Save, Loader2, Upload, Maximize2 } from "lucide-react";
import { useApi } from "@/hook/useApi";
import { alert } from "@/lib/alert";
import {
  MAX_SERVINGS,
  MAX_LABEL_LENGTH,
  SERVING_SHORTCUTS,
  MAX_CHEF_PICKS,
  MAX_TAG_LENGTH,
} from "./regularMenuMappers";

export default function DishFormModal({
  editingId,
  initialForm,
  initialImageUrl = "",
  categories = [],
  onClose,
  onSaved,
}) {
  const { request } = useApi();

  const [formData, setFormData] = useState(initialForm);
  const [existingImageUrl, setExistingImageUrl] = useState(initialImageUrl);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Revoke object URL on unmount/change to prevent memory leaks
  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  // Live preview of customer-facing serving label
  const servingPreview = useMemo(() => {
    const n = parseInt(formData.servings, 10);
    const hasNumber = Number.isInteger(n) && n > 0;
    const en = [
      hasNumber ? `Serves ${n}` : null,
      formData.portionLabelEn.trim() || null,
    ].filter(Boolean);
    const fi = [
      hasNumber ? `${n} hengelle` : null,
      formData.portionLabelFi.trim() || null,
    ].filter(Boolean);
    return { en: en.join(" · "), fi: fi.join(" · ") };
  }, [formData.servings, formData.portionLabelEn, formData.portionLabelFi]);

  const handleCategoryChange = (e) => {
    const selectedId = e.target.value;
    const selectedCat = categories.find((cat) => cat.id === selectedId);
    setFormData((prev) => ({
      ...prev,
      categoryId: selectedCat?.id || "",
      categoryEn: selectedCat?.nameEn || prev.categoryEn,
      categoryFi: selectedCat?.nameFi || prev.categoryFi,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
    e.target.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      let uploadedUrl = existingImageUrl;

      if (imageFile) {
        const imagePayload = new FormData();
        imagePayload.append("image", imageFile);

        const uploadRes = await request({
          method: "POST",
          url: "/upload",
          data: imagePayload,
        });
        uploadedUrl = uploadRes.url;
      }

      const payload = {
        ...formData,
        categoryId: formData.categoryId || null,
        price: parseFloat(formData.price),
        imageUrl: uploadedUrl,
        servings:
          formData.servings === "" ? null : parseInt(formData.servings, 10),
        portionLabelEn: formData.portionLabelEn.trim() || null,
        portionLabelFi: formData.portionLabelFi.trim() || null,
        isChefPick: Boolean(formData.isChefPick),
        chefPickOrder:
          formData.isChefPick && formData.chefPickOrder !== ""
            ? parseInt(formData.chefPickOrder, 10)
            : null,
        chefTagEn: formData.chefTagEn.trim() || null,
        chefTagFi: formData.chefTagFi.trim() || null,
      };

      if (editingId) {
        await request({
          method: "PUT",
          url: `/menu/regular/${editingId}`,
          data: payload,
        });
        alert.success("Dish Updated!", "The dish was updated successfully.");
      } else {
        await request({
          method: "POST",
          url: "/menu/regular",
          data: payload,
        });
        alert.success("Dish Added!", "The dish was added successfully.");
      }

      onSaved();
    } catch (err) {
      const data = err.response?.data;
      const fieldErrors = data?.errors
        ? Object.values(data.errors).join(" ")
        : "";
      const text = [data?.error || data?.message, fieldErrors]
        .filter(Boolean)
        .join(" ");

      alert.error("Operation Failed", text || "Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const activePreview = imagePreview || existingImageUrl;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-3 backdrop-blur-xs sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-6 py-4">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">
              À La Carte Catalog
            </span>
            <h2 className="font-serif text-xl font-bold text-stone-900">
              {editingId ? "Edit Dish" : "Add New Dish"}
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

        {/* Scrollable Form Body */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Category & Price Row */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-600 uppercase">
                Category / Kategoria *
              </label>
              <select
                required
                value={formData.categoryId}
                onChange={handleCategoryChange}
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              >
                {categories.length === 0 ? (
                  <option value="">No active categories available</option>
                ) : (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nameEn} — {cat.nameFi}
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-600 uppercase">
                Price (€ EUR) *
              </label>
              <div className="relative">
                <span className="absolute top-2.5 left-3.5 text-sm font-semibold text-stone-400">
                  €
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  placeholder="16.90"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pr-4 pl-8 text-sm font-semibold text-stone-900 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Bilingual Names */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-600 uppercase">
                English Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Butter Chicken"
                value={formData.nameEn}
                onChange={(e) =>
                  setFormData({ ...formData, nameEn: e.target.value })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-600 uppercase">
                Finnish Name (Nimi Suomeksi) *
              </label>
              <input
                type="text"
                required
                placeholder="esim. Voi Kana"
                value={formData.nameFi}
                onChange={(e) =>
                  setFormData({ ...formData, nameFi: e.target.value })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Bilingual Preparation / Ingredients */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-600 uppercase">
                Preparation / Ingredients (English) *
              </label>
              <textarea
                rows={3}
                required
                placeholder="e.g. Tandoori-grilled chicken in creamy tomato butter sauce..."
                value={formData.preparationEn}
                onChange={(e) =>
                  setFormData({ ...formData, preparationEn: e.target.value })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold tracking-wider text-stone-600 uppercase">
                Preparation / Ingredients (Suomeksi) *
              </label>
              <textarea
                rows={3}
                required
                placeholder="esim. Tandoori-kanaa, kermaista tomaatti-voikastiketta..."
                value={formData.preparationFi}
                onChange={(e) =>
                  setFormData({ ...formData, preparationFi: e.target.value })
                }
                className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>
          </div>

          {/* Bilingual Dish Story */}
          <div className="space-y-3 border-t border-stone-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold tracking-wider text-amber-800 uppercase">
                Dish Story & Heritage (Optional)
              </label>
              <span className="text-[11px] font-medium text-stone-400">
                Shown in Dish Info Modal
              </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-600">
                  Dish Story (English)
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe the regional roots, traditional clay-pot techniques, or royal origins..."
                  value={formData.storyEn}
                  onChange={(e) =>
                    setFormData({ ...formData, storyEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-stone-600">
                  Annostarina (Suomeksi)
                </label>
                <textarea
                  rows={3}
                  placeholder="Kerro annoksen alkuperästä, perinteisistä mausteista tai reseptin historiasta..."
                  value={formData.storyFi}
                  onChange={(e) =>
                    setFormData({ ...formData, storyFi: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Serving Info */}
          <div className="space-y-4 border-t border-stone-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold tracking-wider text-amber-800 uppercase">
                Serving Info (Optional)
              </label>
              <span className="text-[11px] font-medium text-stone-400">
                Shown to customers when ordering
              </span>
            </div>

            <div>
              <label
                htmlFor="dish-servings"
                className="mb-1.5 block text-xs font-medium text-stone-600"
              >
                Serves (number of people)
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  id="dish-servings"
                  type="number"
                  inputMode="numeric"
                  step="1"
                  min="1"
                  max={MAX_SERVINGS}
                  placeholder="e.g. 2"
                  value={formData.servings}
                  onChange={(e) =>
                    setFormData({ ...formData, servings: e.target.value })
                  }
                  className="w-28 rounded-xl border border-stone-300 bg-stone-50 px-4 py-2 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
                {SERVING_SHORTCUTS.map((n) => {
                  const active = formData.servings === String(n);
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, servings: String(n) })
                      }
                      aria-pressed={active}
                      className={`h-9 w-9 rounded-lg border text-sm font-semibold transition-colors ${
                        active
                          ? "border-amber-600 bg-amber-600 text-white"
                          : "border-stone-300 bg-stone-50 text-stone-600 hover:bg-stone-100"
                      }`}
                    >
                      {n}
                    </button>
                  );
                })}
                {formData.servings !== "" && (
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, servings: "" })}
                    className="text-xs font-semibold text-stone-500 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="dish-portion-en"
                  className="mb-1.5 block text-xs font-medium text-stone-600"
                >
                  Portion Size (English)
                </label>
                <input
                  id="dish-portion-en"
                  type="text"
                  maxLength={MAX_LABEL_LENGTH}
                  placeholder="e.g. 6 pcs, 300 g"
                  value={formData.portionLabelEn}
                  onChange={(e) =>
                    setFormData({ ...formData, portionLabelEn: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="dish-portion-fi"
                  className="mb-1.5 block text-xs font-medium text-stone-600"
                >
                  Annoskoko (Suomeksi)
                </label>
                <input
                  id="dish-portion-fi"
                  type="text"
                  maxLength={MAX_LABEL_LENGTH}
                  placeholder="esim. 6 kpl, 300 g"
                  value={formData.portionLabelFi}
                  onChange={(e) =>
                    setFormData({ ...formData, portionLabelFi: e.target.value })
                  }
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>
            </div>

            {(servingPreview.en || servingPreview.fi) && (
              <div className="space-y-0.5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-xs text-stone-500">
                <p>
                  Customers will see:{" "}
                  <span className="font-semibold text-stone-700">
                    {servingPreview.en || "—"}
                  </span>{" "}
                  <span className="text-stone-400">(English)</span>
                </p>
                <p>
                  <span className="invisible">Customers will see: </span>
                  <span className="font-semibold text-stone-700">
                    {servingPreview.fi || "—"}
                  </span>{" "}
                  <span className="text-stone-400">(Suomi)</span>
                </p>
              </div>
            )}
          </div>

          {/* Chef's Recommendation */}
          <div className="space-y-4 border-t border-stone-200 pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-xs font-bold tracking-wider text-amber-800 uppercase">
                Chef&apos;s Recommendation (Optional)
              </label>
              <span className="text-[11px] font-medium text-stone-400">
                Home page section, up to {MAX_CHEF_PICKS} dishes
              </span>
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-stone-200 bg-stone-50 px-4 py-3">
              <input
                type="checkbox"
                checked={formData.isChefPick}
                onChange={(e) =>
                  setFormData({ ...formData, isChefPick: e.target.checked })
                }
                className="mt-0.5 h-4 w-4 accent-amber-600"
              />
              <span>
                <span className="block text-sm font-semibold text-stone-800">
                  Show in the Chef&apos;s Recommended section
                </span>
                <span className="mt-0.5 block text-xs text-stone-500">
                  Uses this dish&apos;s photo, name, description, price and
                  serving info.
                </span>
              </span>
            </label>

            {formData.isChefPick && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="dish-chef-order"
                      className="mb-1.5 block text-xs font-medium text-stone-600"
                    >
                      Position (1 = first)
                    </label>
                    <input
                      id="dish-chef-order"
                      type="number"
                      inputMode="numeric"
                      step="1"
                      min="1"
                      max="99"
                      placeholder="e.g. 1"
                      value={formData.chefPickOrder}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          chefPickOrder: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="dish-chef-tag-en"
                      className="mb-1.5 block text-xs font-medium text-stone-600"
                    >
                      Badge (English)
                    </label>
                    <input
                      id="dish-chef-tag-en"
                      type="text"
                      maxLength={MAX_TAG_LENGTH}
                      placeholder="e.g. House signature"
                      value={formData.chefTagEn}
                      onChange={(e) =>
                        setFormData({ ...formData, chefTagEn: e.target.value })
                      }
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="dish-chef-tag-fi"
                      className="mb-1.5 block text-xs font-medium text-stone-600"
                    >
                      Merkki (suomi)
                    </label>
                    <input
                      id="dish-chef-tag-fi"
                      type="text"
                      maxLength={MAX_TAG_LENGTH}
                      placeholder="esim. Talon tunnus"
                      value={formData.chefTagFi}
                      onChange={(e) =>
                        setFormData({ ...formData, chefTagFi: e.target.value })
                      }
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>
                </div>
                <p className="text-xs text-stone-500">
                  The badge is the small label above the dish name. If left
                  empty, the dish&apos;s category is shown instead.
                </p>
              </>
            )}
          </div>

          {/* Image Upload Zone */}
          <div className="border-t border-stone-200 pt-4">
            <label className="mb-2 block text-xs font-semibold tracking-wider text-stone-600 uppercase">
              Dish Image
            </label>

            {activePreview ? (
              <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-stone-200 bg-stone-50/70 p-4 sm:flex-row sm:justify-between">
                <div className="flex items-center gap-4">
                  <Image
                    src={activePreview}
                    alt="Dish preview"
                    width={96}
                    height={96}
                    unoptimized
                    className="h-24 w-24 rounded-xl border border-stone-200 object-cover shadow-xs"
                  />
                  <div className="space-y-1 text-left">
                    <p className="text-xs font-semibold text-stone-800">
                      {imageFile ? imageFile.name : "Current dish photo"}
                    </p>
                    {existingImageUrl && !imageFile && (
                      <button
                        type="button"
                        onClick={() =>
                          alert.previewImage(
                            existingImageUrl,
                            formData.nameEn || "Dish Photo",
                          )
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:underline"
                      >
                        <Maximize2 className="h-3 w-3" /> Preview Full Size
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100">
                    <Upload className="h-3.5 w-3.5 text-amber-600" />
                    Replace
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview(null);
                      setExistingImageUrl("");
                    }}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="dish-image-input"
                className="block cursor-pointer rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50/50 p-6 text-center transition-colors hover:border-amber-500/60"
              >
                <div className="space-y-1.5">
                  <p className="text-sm text-stone-600">
                    Upload an image or{" "}
                    <span className="font-semibold text-amber-700">browse</span>
                  </p>
                  <p className="text-xs text-stone-400">
                    PNG, JPG, WebP up to 5MB
                  </p>
                </div>
                <input
                  id="dish-image-input"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            )}
          </div>
        </div>

        {/* Sticky Modal Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-stone-200 bg-stone-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-6 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {submitting
              ? editingId
                ? "Saving Changes..."
                : "Publishing Dish..."
              : editingId
                ? "Update Dish"
                : "Save & Add Dish"}
          </button>
        </div>
      </form>
    </div>
  );
}
