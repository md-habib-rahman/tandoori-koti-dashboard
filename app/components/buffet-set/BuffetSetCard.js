"use client";

import {
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Sparkles,
  Repeat,
  UtensilsCrossed,
} from "lucide-react";

export default function BuffetSetCard({
  set,
  isLiveThisWeek,
  onEdit,
  onToggleActive,
  onDelete,
}) {
  const isWeekend = set.type === "WEEKEND_SPECIAL";
  const dishes = set.dishes || [];

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-white transition-all ${
        isLiveThisWeek
          ? "border-emerald-400 ring-2 ring-emerald-500/15 shadow-md"
          : set.isActive
            ? "border-stone-200 shadow-xs hover:border-amber-300"
            : "border-stone-200/80 bg-stone-50/60 opacity-75"
      }`}
    >
      {/* Card Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50/90 px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {isWeekend ? (
            <span className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-0.5 text-xs font-bold text-white">
              <Sparkles className="h-3 w-3" /> Sunday Only
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-md bg-stone-800 px-2.5 py-0.5 text-xs font-bold text-white">
              <Repeat className="h-3 w-3 text-amber-400" /> Set #
              {set.rotationOrder} · Mon–Sat
            </span>
          )}

          <h2 className="font-serif text-lg font-bold text-stone-900">
            {set.nameEn}{" "}
            <span className="font-sans text-xs font-normal text-stone-500">
              / {set.nameFi}
            </span>
          </h2>

          {isLiveThisWeek && (
            <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
              Active This Week
            </span>
          )}

          {!set.isActive && (
            <span className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-700">
              Paused
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleActive(set)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100"
          >
            {set.isActive ? (
              <>
                <Eye className="h-3.5 w-3.5 text-emerald-600" />
                <span>Active</span>
              </>
            ) : (
              <>
                <EyeOff className="h-3.5 w-3.5 text-stone-400" />
                <span>Paused</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onEdit(set)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-600 hover:text-white"
          >
            <Pencil className="h-3.5 w-3.5" />
            Edit Dishes ({dishes.length})
          </button>

          <button
            type="button"
            onClick={() => onDelete(set)}
            title="Move to trash"
            className="grid h-8 w-8 place-items-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600 transition hover:bg-rose-600 hover:text-white"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Unified Dish List */}
      <div className="p-5">
        {dishes.length === 0 ? (
          <p className="py-4 text-center text-xs text-stone-400 italic">
            No dishes assigned to this set yet. Click &quot;Edit Dishes&quot; to
            select menu items.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish) => (
              <div
                key={dish.id}
                className="flex items-start gap-2.5 rounded-xl border border-stone-200/90 bg-stone-50/70 p-3"
              >
                <UtensilsCrossed className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <div className="min-w-0">
                  <p className="truncate font-serif text-sm font-bold text-stone-900">
                    {dish.nameEn}
                  </p>
                  <p className="truncate text-[11px] text-stone-500">
                    {dish.nameFi} · {dish.categoryEn}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
