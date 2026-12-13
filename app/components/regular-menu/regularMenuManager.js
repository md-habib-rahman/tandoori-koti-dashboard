"use client";

import { useState } from "react";
import {
  Plus,
  Search,
  SkipBack,
  SkipForward,
  UtensilsCrossed,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { alert } from "@/lib/alert";
import useAdminRegularMenu from "./useAdminRegularMenu";
import { createEmptyDishForm, mapDishToForm } from "./regularMenuMappers";
import DishTable from "./DishTable";
import DishMobileList from "./DishMobileList";
import DishFormModal from "./DishFormModal";

export default function RegularMenuManager() {
  const {
    trashedItems,
    categories,
    loading,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    currentPage,
    setCurrentPage,
    totalPages,
    totalFiltered,
    paginatedItems,
    refetch,
    deleteDish,
    restoreDish,
  } = useAdminRegularMenu();

  const [view, setView] = useState("active"); // "active" | "trash"
  const [modalState, setModalState] = useState(null);

  const openCreate = () => {
    setModalState({
      editingId: null,
      form: createEmptyDishForm(categories[0]),
      imageUrl: "",
    });
  };

  const openEdit = (item) => {
    setModalState({
      editingId: item.id,
      form: mapDishToForm(item, categories),
      imageUrl: item.imageUrl || "",
    });
  };

  const handleDelete = async (id, nameEn) => {
    const result = await alert.confirm({
      title: `Move "${nameEn}" to Trash?`,
      text: "The dish will be hidden from the menu and can be restored anytime from Trash.",
      confirmText: "Move to Trash",
      cancelText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await deleteDish(id);
      alert.toast(`"${nameEn}" moved to trash`, "success");
    } catch (err) {
      console.error("Delete Error:", err);
      alert.error("Failed to delete dish.", "Please try again.");
    }
  };

  const handleRestore = async (item) => {
    try {
      await restoreDish(item.id);
      alert.success("Dish Restored!", `"${item.nameEn}" is back on the menu.`);
    } catch (err) {
      alert.error(
        "Restore Failed",
        err?.response?.data?.error || "Could not restore dish.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-7">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <UtensilsCrossed className="h-3.5 w-3.5 text-amber-600" />À La
              Carte Catalog · {totalFiltered} Active Dishes
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
              Regular Menu Dishes
            </h1>
            <p className="max-w-xl text-sm text-stone-600">
              Manage bilingual dishes, serving sizes, culinary heritage stories,
              and Chef&apos;s Recommended picks.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Active / Trash Switcher */}
            <div className="inline-flex rounded-xl border border-stone-200 bg-stone-100 p-1">
              <button
                type="button"
                onClick={() => setView("active")}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  view === "active"
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                Active ({totalFiltered})
              </button>
              <button
                type="button"
                onClick={() => setView("trash")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  view === "trash"
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                Trash ({trashedItems.length})
              </button>
            </div>

            {view === "active" && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-700"
              >
                <Plus className="h-4 w-4" />
                Add New Dish
              </button>
            )}
          </div>
        </div>

        {/* Trash View vs Active Inventory */}
        {view === "trash" ? (
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
            {trashedItems.length === 0 ? (
              <div className="p-14 text-center text-sm text-stone-500">
                Trash is empty. Soft-deleted dishes will appear here.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone-200 bg-stone-50/90 text-xs font-semibold tracking-wide text-stone-600 uppercase">
                      <th className="px-5 py-3.5">Dish (EN / FI)</th>
                      <th className="px-5 py-3.5">Category</th>
                      <th className="px-5 py-3.5">Price</th>
                      <th className="px-5 py-3.5">Deleted At</th>
                      <th className="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200/80">
                    {trashedItems.map((item) => (
                      <tr key={item.id} className="bg-stone-50/40">
                        <td className="px-5 py-3.5">
                          <p className="font-serif font-bold text-stone-800">
                            {item.nameEn}
                          </p>
                          <p className="text-xs text-stone-500">
                            {item.nameFi}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-xs text-stone-600">
                          {item.categoryEn}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-stone-700">
                          €{Number(item.price || 0).toFixed(2)}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-stone-500">
                          {new Date(item.deletedAt).toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRestore(item)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Restore
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-6 md:p-8">
            {/* Search & Category Filter */}
            <div className="flex flex-col justify-between gap-4 border-b border-stone-100 pb-6 md:flex-row md:items-center">
              <div className="relative w-full md:w-80">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search by name, category, story..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 py-2.5 pr-4 pl-10 text-sm text-stone-800 placeholder-stone-400 transition-colors focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                />
              </div>

              <div className="w-full md:w-64">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 focus:outline-none"
                >
                  <option value="ALL">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.nameEn}>
                      {cat.nameEn} ({cat.nameFi})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <DishTable
              items={paginatedItems}
              loading={loading}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
            <DishMobileList
              items={paginatedItems}
              loading={loading}
              onEdit={openEdit}
              onDelete={handleDelete}
            />

            {/* Pagination */}
            <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 pt-5">
              <p className="text-xs text-stone-500">
                Page{" "}
                <span className="font-semibold text-stone-800">
                  {currentPage}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-stone-800">
                  {totalPages}
                </span>
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  disabled={currentPage === 1}
                  className="cursor-pointer rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-600 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <SkipBack size={16} />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  disabled={currentPage === totalPages}
                  className="cursor-pointer rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-semibold text-stone-600 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <SkipForward size={16} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add / Edit Modal */}
        {modalState && (
          <DishFormModal
            editingId={modalState.editingId}
            initialForm={modalState.form}
            initialImageUrl={modalState.imageUrl}
            categories={categories}
            onClose={() => setModalState(null)}
            onSaved={() => {
              setModalState(null);
              refetch();
            }}
          />
        )}
      </div>
    </div>
  );
}
