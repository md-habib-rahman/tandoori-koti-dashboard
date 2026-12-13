"use client";

import {
  Search,
  X,
  Plus,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";
import { alert } from "@/lib/alert";
import useRegularMenuPicker from "./useRegularMenuPicker";

export default function RegularMenuPickerModal({
  existingNames = [],
  onSelectDish,
  onClose,
}) {
  const {
    isLoading,
    error,
    categories,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    page,
    setPage,
    totalPages,
    totalFiltered,
    paginatedDishes,
    refetch,
  } = useRegularMenuPicker();

  const normalizedExisting = new Set(
    existingNames.map((n) => n?.trim().toLowerCase()).filter(Boolean),
  );

  const handlePick = (dish) => {
    const label = dish.nameEn || dish.nameFi || "Dish";
    onSelectDish({
      id: dish.id,
      regularMenuId: dish.id,
      imageUrl: dish.imageUrl || null,
      nameEn: dish.nameEn || dish.nameFi || "",
      nameFi: dish.nameFi || dish.nameEn || "",
      descEn: dish.preparationEn || dish.preparationFi || "",
      descFi: dish.preparationFi || dish.preparationEn || "",
      price: dish.price ?? "",
      featured: false,
    });
    alert.toast(`Added "${label}"`, "success");
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[86vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-stone-50 px-6 py-4">
          <div>
            <h3 className="text-lg font-bold text-stone-900">
              Add Dishes from À La Carte Menu
            </h3>
            <p className="text-xs text-stone-500">
              {totalFiltered} dishes available · Page {page} of {totalPages}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 bg-white text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search & Category Pills */}
        <div className="space-y-3 border-b border-stone-200 bg-stone-50/50 px-6 py-4">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              placeholder="Search dishes by English/Finnish name or ingredients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-full border border-stone-300 bg-white py-2 pr-4 pl-10 text-xs text-stone-900 placeholder:text-stone-400 focus:border-amber-600 focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categories.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "border-amber-600 bg-amber-600 text-white"
                      : "border-stone-200 bg-white text-stone-700 hover:border-amber-400 hover:text-stone-900"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Paginated Results */}
        <div className="flex-1 overflow-y-auto bg-stone-50/40 p-5">
          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-xs text-stone-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-amber-600" />
              Loading regular menu...
            </div>
          ) : error ? (
            <div className="space-y-3 rounded-xl border border-red-200 bg-red-50 p-6 text-center text-xs text-red-700">
              <p>{error}</p>
              <button
                type="button"
                onClick={refetch}
                className="rounded-lg bg-amber-600 px-4 py-1.5 font-semibold text-white"
              >
                Retry
              </button>
            </div>
          ) : paginatedDishes.length === 0 ? (
            <div className="py-16 text-center text-xs text-stone-500">
              No dishes match your filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {paginatedDishes.map((dish) => {
                const alreadyAdded = normalizedExisting.has(
                  (dish.nameEn || dish.nameFi)?.trim().toLowerCase(),
                );

                return (
                  <div
                    key={dish.id}
                    className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 transition ${
                      alreadyAdded
                        ? "border-emerald-200 bg-emerald-50/50"
                        : "border-stone-200 bg-white hover:border-amber-300"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="truncate font-serif text-sm font-bold text-stone-900">
                          {dish.nameEn || dish.nameFi}
                        </span>
                        <span className="shrink-0 font-serif text-sm font-bold text-amber-700">
                          €{Number(dish.price || 0).toFixed(2)}
                        </span>
                      </div>

                      {dish.nameFi && dish.nameEn && (
                        <p className="truncate text-[11px] text-stone-500">
                          {dish.nameFi}
                        </p>
                      )}

                      <p className="mt-1 line-clamp-2 text-xs text-stone-600">
                        {dish.preparationEn || dish.preparationFi}
                      </p>

                      <span className="mt-2 inline-block rounded-md border border-stone-200 bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-700">
                        {dish.categoryEn || dish.category}
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={alreadyAdded}
                      onClick={() => handlePick(dish)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        alreadyAdded
                          ? "cursor-default border border-emerald-200 bg-emerald-100 text-emerald-800"
                          : "bg-amber-600 text-white hover:bg-amber-700"
                      }`}
                    >
                      {alreadyAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5" /> Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" /> Add
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between border-t border-stone-200 bg-stone-50 px-6 py-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Prev
            </button>

            <span className="px-2 text-xs text-stone-600">
              Page <strong className="text-stone-900">{page}</strong> of{" "}
              <strong className="text-stone-900">{totalPages}</strong>
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-40"
            >
              Next <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-stone-900 px-5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
