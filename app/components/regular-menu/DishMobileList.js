"use client";

import Image from "next/image";
import { PenLine, Trash } from "lucide-react";

export default function DishMobileList({ items, loading, onEdit, onDelete }) {
  return (
    <div className="mt-4 space-y-3 md:hidden">
      {loading ? (
        <div className="animate-pulse space-y-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="flex gap-3 rounded-xl border border-stone-200 p-3.5"
            >
              <div className="h-12 w-12 shrink-0 rounded-lg bg-stone-100" />
              <div className="flex-1 space-y-2">
                <div className="h-3 w-2/3 rounded bg-stone-100" />
                <div className="h-2.5 w-1/3 rounded bg-stone-100" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-400">
          No dishes found matching your query.
        </p>
      ) : (
        items.map((item) => (
          <div
            key={item.id}
            className="space-y-3 rounded-xl border border-stone-200 p-3.5"
          >
            <div className="flex items-start gap-3">
              {item.imageUrl ? (
                <Image
                  src={item.imageUrl}
                  alt={item.nameEn || "Dish image"}
                  width={48}
                  height={48}
                  unoptimized
                  className="h-12 w-12 shrink-0 rounded-lg border border-stone-200 object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs font-semibold text-stone-400">
                  N/A
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate leading-tight font-semibold text-stone-900">
                      {item.nameEn}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      {item.nameFi}
                    </p>
                  </div>
                  <span className="shrink-0 text-sm font-bold text-stone-900">
                    €{parseFloat(item.price).toFixed(2)}
                  </span>
                </div>
                <span className="mt-1.5 inline-block rounded-md border border-amber-200/60 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
                  {item.categoryEn}
                </span>
                {item.isChefPick && (
                  <span className="mt-1.5 ml-1.5 inline-block rounded-md border border-amber-300 bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    Chef&apos;s pick
                    {item.chefPickOrder ? ` #${item.chefPickOrder}` : ""}
                  </span>
                )}
              </div>
            </div>

            <div className="pl-1 text-xs text-stone-600">
              <p className="line-clamp-2 font-medium text-stone-700">
                {item.preparationEn}
              </p>
              {(item.servings || item.portionLabelEn) && (
                <p className="mt-1 text-stone-500">
                  {[
                    item.servings ? `Serves ${item.servings}` : null,
                    item.portionLabelEn || null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
              {(item.storyEn || item.storyFi) && (
                <span className="mt-1.5 inline-block rounded border border-amber-200/60 bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                  Story Added
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 border-t border-stone-100 pt-2">
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-100"
              >
                <PenLine size={14} /> Edit
              </button>
              <button
                type="button"
                onClick={() => onDelete(item.id, item.nameEn)}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100"
              >
                <Trash size={14} /> Delete
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
