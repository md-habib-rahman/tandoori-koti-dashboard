"use client";

import {
  Pencil,
  Trash2,
  Star,
  Eye,
  EyeOff,
  Image as ImageIcon,
  ArrowLeftRight,
} from "lucide-react";
import { alert } from "@/lib/alert";

export default function ShowcaseSectionCard({
  section,
  index,
  onEdit,
  onToggleActive,
  onDelete,
}) {
  const isImageRight = index % 2 === 1;

  return (
    <article
      className={`group overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
        section.isActive
          ? "border-stone-200 shadow-sm hover:border-amber-300 hover:shadow-md"
          : "border-stone-200/80 bg-stone-50/60 opacity-75"
      }`}
    >
      {/* Top Status & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50/90 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center rounded-md bg-amber-600 px-2.5 py-0.5 text-xs font-bold text-white">
            Block #{section.sortOrder}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-0.5 text-xs font-medium text-stone-700">
            <ArrowLeftRight className="h-3 w-3 text-amber-600" />
            {isImageRight ? "Zigzag: Photo Right" : "Zigzag: Photo Left"}
          </span>

          <span className="font-mono text-xs text-stone-400">
            /{section.slug}
          </span>

          {!section.isActive && (
            <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
              Hidden from Storefront
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleActive(section)}
            title={section.isActive ? "Hide section" : "Publish section"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
          >
            {section.isActive ? (
              <>
                <Eye className="h-3.5 w-3.5 text-emerald-600" />
                <span>Live</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-stone-400" />
                <span>Hidden</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onEdit(section)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-600 hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Block
          </button>

          <button
            type="button"
            onClick={() => onDelete(section)}
            title="Delete section"
            className="grid h-8 w-8 place-items-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Zigzag Live Layout Preview */}
      <div className="grid grid-cols-1 items-center gap-6 p-6 lg:grid-cols-12">
        {/* Framed Photo */}
        <div
          className={`lg:col-span-4 ${isImageRight ? "lg:order-2" : "lg:order-1"}`}
        >
          <div
            onClick={() =>
              section.image &&
              alert.previewImage(section.image, section.title?.en)
            }
            className={`relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-xl border border-stone-200 bg-stone-100 shadow-xs ${
              section.image ? "cursor-zoom-in" : ""
            }`}
          >
            {section.image ? (
              <img
                src={section.image}
                alt={section.alt?.en || section.title?.en}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-stone-400">
                <ImageIcon className="h-8 w-8" />
              </div>
            )}
          </div>
        </div>

        {/* Copy & Dish Rows */}
        <div
          className={`space-y-4 lg:col-span-8 ${isImageRight ? "lg:order-1" : "lg:order-2"}`}
        >
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-0.5 text-xs font-semibold text-amber-800">
                {section.tag?.en}
              </span>
              <span className="text-xs text-stone-500">
                FI: {section.tag?.fi}
              </span>
            </div>

            <h2 className="mt-2 font-serif text-2xl font-bold text-stone-900">
              {section.title?.en}{" "}
              <span className="font-sans text-sm font-normal text-stone-500">
                / {section.title?.fi}
              </span>
            </h2>

            <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-stone-600">
              {section.desc?.en}
            </p>
          </div>

          {/* 2x2 Compact Dish Preview Grid */}
          <div className="grid grid-cols-1 gap-2.5 rounded-xl border border-stone-200/80 bg-stone-50/80 p-3.5 sm:grid-cols-2">
            {(section.items || []).map((item) => (
              <div
                key={item.id}
                className={`rounded-lg border px-3 py-2.5 ${
                  item.featured
                    ? "border-amber-300 bg-amber-50/70"
                    : "border-stone-200/80 bg-white"
                }`}
              >
                <div className="flex items-baseline gap-2">
                  <span className="truncate font-serif text-sm font-bold text-stone-900">
                    {item.name?.en}
                  </span>
                  {item.featured && (
                    <Star className="h-3 w-3 shrink-0 fill-amber-500 text-amber-500" />
                  )}
                  <span className="min-w-2 flex-1 border-b border-dotted border-stone-300" />
                  <span className="shrink-0 font-serif text-sm font-bold text-amber-700">
                    €{Number(item.price).toFixed(2)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-1 text-xs text-stone-500">
                  {item.desc?.en}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
