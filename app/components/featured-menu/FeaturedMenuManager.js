"use client";

import { useState } from "react";
import {
  Plus,
  Loader2,
  Sparkles,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { alert } from "@/lib/alert";
import useAdminFeaturedMenu from "./useAdminFeaturedMenu";
import {
  createEmptyFeaturedCategoryForm,
  mapFeaturedCategoryToForm,
} from "./featuredMenuMappers";
import FeaturedCategoryCard from "./FeaturedCategoryCard";
import FeaturedCategoryModal from "./FeaturedCategoryModal";

export default function FeaturedMenuManager() {
  const {
    categories,
    trashedCategories,
    loading,
    error,
    refetch,
    toggleVisibility,
    deleteCategory,
    restoreCategory,
  } = useAdminFeaturedMenu();

  const [view, setView] = useState("active"); // "active" | "trash"
  const [editorState, setEditorState] = useState(null);

  const openCreate = () => {
    setEditorState({
      editingId: null,
      form: createEmptyFeaturedCategoryForm(categories.length + 1),
    });
  };

  const openEdit = (category) => {
    setEditorState({
      editingId: category.id,
      form: mapFeaturedCategoryToForm(category),
    });
  };

  const handleToggle = async (category) => {
    try {
      const nextState = !category.isActive;
      await toggleVisibility(category);
      alert.toast(
        nextState ? "Category panel is now live" : "Category panel hidden",
        "success",
      );
    } catch (err) {
      alert.error(
        "Update Failed",
        err?.response?.data?.error || "Could not update panel visibility.",
      );
    }
  };

  const handleDelete = async (category) => {
    const result = await alert.confirm({
      title: `Move "${category.name?.en}" to Trash?`,
      text: "You can restore this homepage menu panel anytime from the Trash tab.",
      confirmText: "Move to Trash",
      cancelText: "Keep Panel",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteCategory(category.id);
      alert.toast(`"${category.name?.en}" moved to trash`, "success");
    } catch (err) {
      alert.error(
        "Delete Failed",
        err?.response?.data?.error || "Could not delete category panel.",
      );
    }
  };

  const handleRestore = async (category) => {
    try {
      await restoreCategory(category.id);
      alert.success(
        "Restored",
        `"${category.name?.en}" is back on the homepage.`,
      );
    } catch (err) {
      alert.error(
        "Restore Failed",
        err?.response?.data?.error || "Could not restore category panel.",
      );
    }
  };

  const activeCount = categories.filter((c) => c.isActive).length;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-7">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Homepage &quot;A taste of our menu&quot; · {activeCount} Active
              Panels
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
              Featured Menu Highlights
            </h1>
            <p className="max-w-xl text-sm text-stone-600">
              Manage the two side-by-side category panels displayed on the
              homepage. Highlight signature dishes with the Favourite badge.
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
                New Category Panel
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-sm text-stone-500">
            <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-amber-600" />
            Loading featured categories...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        ) : view === "trash" ? (
          trashedCategories.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center text-sm text-stone-500">
              Trash is empty. Soft-deleted featured panels will appear here.
            </div>
          ) : (
            <div className="space-y-4">
              {trashedCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-stone-400">
                        /{cat.slug}
                      </span>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                        {(cat.items || []).length} dishes
                      </span>
                    </div>
                    <h3 className="mt-1 font-serif text-lg font-bold text-stone-800">
                      {cat.name?.en}{" "}
                      <span className="font-sans text-sm font-normal text-stone-500">
                        / {cat.name?.fi}
                      </span>
                    </h3>
                    <p className="text-xs text-stone-400">
                      Deleted on {new Date(cat.deletedAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRestore(cat)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore Panel
                  </button>
                </div>
              ))}
            </div>
          )
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center">
            <h3 className="font-serif text-xl font-bold text-stone-900">
              No Featured Panels Yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">
              Add your Starters and Main courses panels to populate the homepage
              menu preview.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Plus className="h-4 w-4" /> Create First Panel
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {categories.map((category, idx) => (
              <FeaturedCategoryCard
                key={category.id}
                category={category}
                index={idx}
                onEdit={openEdit}
                onToggleActive={handleToggle}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {editorState && (
          <FeaturedCategoryModal
            editingId={editorState.editingId}
            initialForm={editorState.form}
            onClose={() => setEditorState(null)}
            onSaved={() => {
              const wasEditing = Boolean(editorState.editingId);
              setEditorState(null);
              refetch();
              alert.success(
                wasEditing ? "Panel Updated" : "Panel Created",
                "Homepage menu highlights have been saved.",
              );
            }}
          />
        )}
      </div>
    </div>
  );
}