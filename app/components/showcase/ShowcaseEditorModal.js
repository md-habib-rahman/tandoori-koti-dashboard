"use client";

import { useState } from "react";
import {
  Upload,
  Save,
  X,
  Loader2,
  Image as ImageIcon,
  Globe,
  Maximize2,
} from "lucide-react";
import { useApi } from "@/hook/useApi";
import { alert } from "@/lib/alert";
import { UPLOAD_PATH, UPLOAD_FIELD_NAME } from "./showcaseMappers";
import ShowcaseDishEditor from "./ShowcaseDishEditor";

export default function ShowcaseEditorModal({
  editingId,
  initialForm,
  onClose,
  onSaved,
}) {
  const [form, setForm] = useState(initialForm);
  const [activeLang, setActiveLang] = useState("en");
  const { request: saveRequest, isLoading: saving } = useApi();
  const { request: uploadRequest, isLoading: uploading } = useApi();

  const handleTitleEnChange = (val) => {
    setForm((prev) => {
      const shouldAutoSlug =
        !editingId &&
        (!prev.slug ||
          prev.slug ===
            prev.titleEn
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, "-")
              .replace(/(^-|-$)/g, ""));

      return {
        ...prev,
        titleEn: val,
        ...(shouldAutoSlug && {
          slug: val
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        }),
      };
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append(UPLOAD_FIELD_NAME, file);

    try {
      const res = await uploadRequest({
        url: UPLOAD_PATH,
        method: "POST",
        data: formData,
      });
      if (res?.url) {
        setForm((prev) => ({ ...prev, imageUrl: res.url }));
        alert.toast("Photo uploaded to Cloudinary", "success");
      }
    } catch (err) {
      alert.error(
        "Upload Failed",
        err?.response?.data?.error || "Could not upload image.",
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const validItems = form.items
        .filter((it) => it.nameEn.trim() || it.nameFi.trim())
        .map((it, idx) => ({
          ...it,
          price: Number(it.price) || 0,
          sortOrder: idx + 1,
        }));

      const payload = {
        ...form,
        sortOrder: Number(form.sortOrder) || 1,
        items: validItems,
      };

      await saveRequest({
        url: editingId ? `/menu/showcase/${editingId}` : "/menu/showcase",
        method: editingId ? "PUT" : "POST",
        data: payload,
      });

      onSaved();
    } catch (err) {
      alert.error(
        "Save Failed",
        err?.response?.data?.error || "Failed to save showcase block.",
      );
    }
  };

  const hasMissingFi =
    !form.tagFi.trim() || !form.titleFi.trim() || !form.descFi.trim();
  const hasMissingEn =
    !form.tagEn.trim() || !form.titleEn.trim() || !form.descEn.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-3 backdrop-blur-xs sm:p-6">
      <form
        onSubmit={handleSubmit}
        className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl"
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-6 py-4">
          <div>
            <span className="text-[11px] font-bold tracking-wider text-amber-700 uppercase">
              Tandoori Koti Menu Studio
            </span>
            <h2 className="font-serif text-xl font-bold text-stone-900">
              {editingId ? "Edit Showcase Block" : "Create Showcase Block"}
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

        {/* Two-Column Split Workspace */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-12">
          {/* LEFT PANE: Photo, Visibility & Bilingual Section Copy */}
          <div className="space-y-5 border-b border-stone-200 bg-stone-50/70 p-6 lg:col-span-5 lg:border-r lg:border-b-0">
            {/* Image Dropzone Card */}
            <div className="space-y-2.5">
              <label className="block text-xs font-semibold text-stone-700">
                Showcase Photo *
              </label>

              <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-xl border-2 border-dashed border-stone-300 bg-white">
                {form.imageUrl ? (
                  <>
                    <img
                      src={form.imageUrl}
                      alt="Showcase preview"
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center gap-2 bg-stone-950/45 opacity-0 transition group-hover:opacity-100">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-stone-900 shadow-lg hover:bg-amber-50">
                        <Upload className="h-3.5 w-3.5 text-amber-600" />
                        Replace
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={uploading}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          alert.previewImage(
                            form.imageUrl,
                            form.titleEn || "Showcase Photo",
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-full bg-stone-900/90 px-3.5 py-2 text-xs font-bold text-white shadow-lg hover:bg-stone-900"
                      >
                        <Maximize2 className="h-3.5 w-3.5" />
                        Preview
                      </button>
                    </div>
                  </>
                ) : (
                  <label className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 p-4 text-center hover:bg-stone-50">
                    {uploading ? (
                      <Loader2 className="h-7 w-7 animate-spin text-amber-600" />
                    ) : (
                      <div className="grid h-11 w-11 place-items-center rounded-full bg-amber-50 text-amber-600">
                        <ImageIcon className="h-5 w-5" />
                      </div>
                    )}
                    <span className="text-xs font-semibold text-stone-800">
                      {uploading
                        ? "Uploading to Cloudinary..."
                        : "Click to upload showcase photo"}
                    </span>
                    <span className="text-[11px] text-stone-400">
                      JPG, PNG or WebP
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="hidden"
                    />
                  </label>
                )}
              </div>

              <input
                required
                type="url"
                placeholder="https://res.cloudinary.com/..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
              />
            </div>

            {/* Slug, Order & Visibility */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2">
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
                  Order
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

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-stone-200 bg-white px-3.5 py-2.5">
              <span className="text-xs font-medium text-stone-800">
                Visible on Public Menu Page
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

            {/* Bilingual Language Tabs (EN / FI) */}
            <div className="space-y-3.5 rounded-xl border border-stone-200 bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                  <Globe className="h-3.5 w-3.5 text-amber-600" />
                  Section Copy
                </span>

                <div className="inline-flex rounded-lg border border-stone-200 bg-stone-100 p-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveLang("en")}
                    className={`relative rounded-md px-3 py-1 text-xs font-semibold transition ${
                      activeLang === "en"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    English
                    {hasMissingEn && (
                      <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveLang("fi")}
                    className={`relative rounded-md px-3 py-1 text-xs font-semibold transition ${
                      activeLang === "fi"
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    Suomi (FI)
                    {hasMissingFi && (
                      <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-red-500" />
                    )}
                  </button>
                </div>
              </div>

              {activeLang === "en" ? (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Section Pill / Tag (EN) *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Starters"
                      value={form.tagEn}
                      onChange={(e) =>
                        setForm({ ...form, tagEn: e.target.value })
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Section Heading (EN) *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g. Crisp & Spiced Beginnings"
                      value={form.titleEn}
                      onChange={(e) => handleTitleEnChange(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Intro Text (EN)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Describe this showcase category..."
                      value={form.descEn}
                      onChange={(e) =>
                        setForm({ ...form, descEn: e.target.value })
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Photo Alt Text (EN)
                    </label>
                    <input
                      type="text"
                      value={form.altEn}
                      onChange={(e) =>
                        setForm({ ...form, altEn: e.target.value })
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Section Pill / Tag (FI) *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="esim. Alkuruoat"
                      value={form.tagFi}
                      onChange={(e) =>
                        setForm({ ...form, tagFi: e.target.value })
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Section Heading (FI) *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="esim. Rapeat ja mausteiset aloitukset"
                      value={form.titleFi}
                      onChange={(e) =>
                        setForm({ ...form, titleFi: e.target.value })
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Intro Text (FI)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Kuvaile osio suomeksi..."
                      value={form.descFi}
                      onChange={(e) =>
                        setForm({ ...form, descFi: e.target.value })
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-medium text-stone-600">
                      Photo Alt Text (FI)
                    </label>
                    <input
                      type="text"
                      value={form.altFi}
                      onChange={(e) =>
                        setForm({ ...form, altFi: e.target.value })
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANE: Curated Showcase Dishes */}
          <div className="bg-white p-6 lg:col-span-7">
            <ShowcaseDishEditor
              items={form.items}
              onChange={(updatedItems) =>
                setForm((prev) => ({ ...prev, items: updatedItems }))
              }
            />
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50 px-6 py-4">
          <span className="text-xs text-stone-500">
            {hasMissingFi || hasMissingEn
              ? "Tip: Check both English & Suomi tabs before saving."
              : "Both English and Finnish copy ready."}
          </span>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-amber-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? "Saving Block..." : "Save Showcase Block"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
