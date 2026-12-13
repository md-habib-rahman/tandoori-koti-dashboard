"use client";

import { Pencil, Trash2, Star, Eye, EyeOff, Columns2 } from "lucide-react";

export default function FeaturedCategoryCard({
  category,
  index,
  onEdit,
  onToggleActive,
  onDelete,
}) {
  const columnPosition = index === 0 ? "Left Column" : index === 1 ? "Right Column" : `Column #${index + 1}`;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
        category.isActive
          ? "border-stone-200 shadow-sm hover:border-amber-300 hover:shadow-md"
          : "border-stone-200/80 bg-stone-50/60 opacity-75"
      }`}
    >
      {/* Top Status & Action Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50/90 px-5 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center rounded-md bg-amber-600 px-2.5 py-0.5 text-xs font-bold text-white">
            #{category.sortOrder}
          </span>

          <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-medium text-stone-700">
            <Columns2 className="h-3 w-3 text-amber-600" />
            {columnPosition}
          </span>

          <span className="font-mono text-xs text-stone-400">
            /{category.slug}
          </span>

          {!category.isActive && (
            <span className="rounded-full border border-red-200 bg-red-50 px-2 py-0.5 text-[11px] font-medium text-red-700">
              Hidden
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleActive(category)}
            title={category.isActive ? "Hide column" : "Show column"}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
          >
            {category.isActive ? (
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
            onClick={() => onEdit(category)}
            className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-600 hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit
          </button>

          <button
            type="button"
            onClick={() => onDelete(category)}
            title="Delete category"
            className="grid h-8 w-8 place-items-center rounded-lg border border-red-200 bg-red-50 text-red-600 transition hover:bg-red-600 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Panel Body */}
      <div className="flex-1 space-y-4 p-5">
        <div className="border-b border-dashed border-stone-200 pb-3">
          <h2 className=" text-2xl font-bold text-stone-900">
            {category.name?.en}{" "}
            <span className="font-sans text-sm font-normal text-stone-500">
              / {category.name?.fi}
            </span>
          </h2>
        </div>

        <ul className="space-y-2.5">
          {(category.items || []).map((item) => (
            <li
              key={item.id}
              className={`rounded-xl border p-3 ${
                item.featured
                  ? "border-amber-300 bg-amber-50/70"
                  : "border-stone-200/80 bg-stone-50/50"
              }`}
            >
              <div className="flex items-baseline gap-2">
                <span className=" text-sm font-bold text-stone-900">
                  {item.name?.en}
                </span>
                {item.featured && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    <Star className="h-2.5 w-2.5 fill-amber-500 text-amber-500" />
                    Favourite
                  </span>
                )}
                <span className="min-w-2 flex-1 border-b border-dotted border-stone-300" />
                <span className="shrink-0 text-sm font-bold text-amber-700">
                  €{Number(item.price).toFixed(2)}
                </span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                {item.desc?.en}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}