"use client";

import { useState } from "react";
import { Plus, Loader2, FolderKanban, Trash2, RotateCcw } from "lucide-react";
import { alert } from "@/lib/alert";
import useAdminCategories from "./useAdminCategories";
import CategoryTable from "./CategoryTable";
import CategoryFormModal from "./CategoryFormModal";

export default function MenuCategoryManager() {
  const {
    categories,
    trashedCategories,
    loading,
    error,
    refetch,
    toggleVisibility,
    deleteCategory,
    restoreCategory,
  } = useAdminCategories();

  const [view, setView] = useState("active"); // "active" | "trash"
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const openCreate = () => {
    setEditingCategory(null);
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCategory(cat);
    setModalOpen(true);
  };

  const handleToggle = async (cat) => {
    try {
      const next = !cat.isActive;
      await toggleVisibility(cat);
      alert.toast(
        next ? `"${cat.nameEn}" activated` : `"${cat.nameEn}" hidden`,
        "success",
      );
    } catch (err) {
      alert.error(
        "Update Failed",
        err?.response?.data?.error || "Could not update category status.",
      );
    }
  };

  const handleDelete = async (cat) => {
    if (cat.dishCount > 0) {
      alert.error(
        "Category In Use",
        `"${cat.nameEn}" currently has ${cat.dishCount} active dish(es). Reassign or delete those dishes first.`,
      );
      return;
    }

    const result = await alert.confirm({
      title: `Move "${cat.nameEn}" to Trash?`,
      text: "You can restore this category later from the Trash tab.",
      confirmText: "Move to Trash",
      cancelText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteCategory(cat.id);
      alert.toast(`"${cat.nameEn}" moved to trash`, "success");
    } catch (err) {
      alert.error(
        "Delete Failed",
        err?.response?.data?.error || "Could not delete category.",
      );
    }
  };

  const handleRestore = async (cat) => {
    try {
      await restoreCategory(cat.id);
      alert.success("Restored", `"${cat.nameEn}" is active again.`);
    } catch (err) {
      alert.error(
        "Restore Failed",
        err?.response?.data?.error || "Could not restore category.",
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
              <FolderKanban className="h-3.5 w-3.5 text-amber-600" />À La Carte
              Menu Structure · {categories.length} Active
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
              Menu Categories
            </h1>
            <p className="max-w-xl text-sm text-stone-600">
              Create and organize bilingual menu categories used when adding or
              filtering dishes in the regular menu.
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
                Active ({categories.length})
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
                Trash ({trashedCategories.length})
              </button>
            </div>

            {view === "active" && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-700"
              >
                <Plus className="h-4 w-4" />
                New Category
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-sm text-stone-500">
            <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-amber-600" />
            Loading categories...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        ) : view === "trash" ? (
          trashedCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center text-sm text-stone-500">
              Trash is empty. Soft-deleted categories will appear here.
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xs">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-stone-50/90 text-xs font-semibold tracking-wide text-stone-600 uppercase">
                    <th className="px-5 py-3.5">English Name</th>
                    <th className="px-5 py-3.5">Finnish Name</th>
                    <th className="px-5 py-3.5">Deleted At</th>
                    <th className="px-5 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200/80">
                  {trashedCategories.map((cat) => (
                    <tr key={cat.id} className="bg-stone-50/40">
                      <td className="px-5 py-3.5 font-serif text-base font-bold text-stone-700">
                        {cat.nameEn}
                      </td>
                      <td className="px-5 py-3.5 text-stone-600">
                        {cat.nameFi}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-stone-500">
                        {new Date(cat.deletedAt).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => handleRestore(cat)}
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
          )
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center">
            <h3 className="font-serif text-xl font-bold text-stone-900">
              No Categories Yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">
              Create your first bilingual category (e.g., Starters / Alkuruoat)
              to organize your menu items.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Plus className="h-4 w-4" /> Add First Category
            </button>
          </div>
        ) : (
          <CategoryTable
            categories={categories}
            onEdit={openEdit}
            onToggleActive={handleToggle}
            onDelete={handleDelete}
          />
        )}

        {modalOpen && (
          <CategoryFormModal
            editingCategory={editingCategory}
            nextOrder={categories.length + 1}
            onClose={() => setModalOpen(false)}
            onSaved={() => {
              setModalOpen(false);
              refetch();
              alert.success(
                editingCategory ? "Category Updated" : "Category Created",
                "Menu category list has been updated.",
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
