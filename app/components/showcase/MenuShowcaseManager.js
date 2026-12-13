"use client";

import { useState } from "react";
import {
  Plus,
  Loader2,
  Sparkles,
  Trash2,
  RotateCcw,
  Image as ImageIcon,
} from "lucide-react";
import { alert } from "@/lib/alert";
import useAdminShowcase from "./useAdminShowcase";
import { createEmptySectionForm, mapSectionToForm } from "./showcaseMappers";
import ShowcaseSectionCard from "./ShowcaseSectionCard";
import ShowcaseEditorModal from "./ShowcaseEditorModal";

export default function MenuShowcaseManager() {
  const {
    sections,
    trashedSections,
    loading,
    error,
    refetch,
    toggleVisibility,
    deleteSection,
    restoreSection,
  } = useAdminShowcase();

  const [view, setView] = useState("active"); // "active" | "trash"
  const [editorState, setEditorState] = useState(null);

  const openCreate = () => {
    setEditorState({
      editingId: null,
      form: createEmptySectionForm(sections.length + 1),
    });
  };

  const openEdit = (section) => {
    setEditorState({
      editingId: section.id,
      form: mapSectionToForm(section),
    });
  };

  const handleToggle = async (section) => {
    try {
      const nextState = !section.isActive;
      await toggleVisibility(section);
      alert.toast(
        nextState ? "Showcase block is now live" : "Showcase block hidden",
        "success",
      );
    } catch (err) {
      alert.error(
        "Visibility Update Failed",
        err?.response?.data?.error || "Could not update block visibility.",
      );
    }
  };

  const handleDelete = async (section) => {
    const result = await alert.confirm({
      title: `Move "${section.title?.en}" to Trash?`,
      text: "You can restore this showcase block anytime from the Trash tab.",
      confirmText: "Move to Trash",
      cancelText: "Keep Block",
    });

    if (!result.isConfirmed) return;

    try {
      await deleteSection(section.id);
      alert.toast(`"${section.title?.en}" moved to trash`, "success");
    } catch (err) {
      alert.error(
        "Delete Failed",
        err?.response?.data?.error || "Could not delete showcase section.",
      );
    }
  };

  const handleRestore = async (section) => {
    try {
      await restoreSection(section.id);
      alert.success(
        "Restored",
        `"${section.title?.en}" is back on the Menu page.`,
      );
    } catch (err) {
      alert.error(
        "Restore Failed",
        err?.response?.data?.error || "Could not restore showcase block.",
      );
    }
  };

  const activeCount = sections.filter((s) => s.isActive).length;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:p-7">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Sparkles className="h-3.5 w-3.5 text-amber-600" />
              Storefront Editorial Blocks · {activeCount} Active
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
              Menu Showcase Manager
            </h1>
            <p className="max-w-xl text-sm text-stone-600">
              Curate the alternating zigzag showcase blocks displayed beneath
              the Menu hero banner. Each block pairs a featured photograph with
              up to four signature dishes.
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
                Active ({sections.length})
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
                Trash ({trashedSections.length})
              </button>
            </div>

            {view === "active" && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-700"
              >
                <Plus className="h-4 w-4" />
                New Showcase Block
              </button>
            )}
          </div>
        </div>

        {/* Content Area */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-sm text-stone-500">
            <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-amber-600" />
            Loading showcase blocks...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        ) : view === "trash" ? (
          trashedSections.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center text-sm text-stone-500">
              Trash is empty. Soft-deleted showcase blocks will appear here.
            </div>
          ) : (
            <div className="space-y-4">
              {trashedSections.map((section) => (
                <div
                  key={section.id}
                  className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-4">
                    <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
                      {section.image ? (
                        <img
                          src={section.image}
                          alt={section.title?.en}
                          className="h-full w-full object-cover opacity-80"
                        />
                      ) : (
                        <div className="grid h-full w-full place-items-center text-stone-400">
                          <ImageIcon className="h-5 w-5" />
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                        {section.tag?.en} · {(section.items || []).length} dishes
                      </span>
                      <h3 className="mt-1 font-serif text-lg font-bold text-stone-800">
                        {section.title?.en}
                      </h3>
                      <p className="text-xs text-stone-400">
                        Deleted on{" "}
                        {new Date(section.deletedAt).toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRestore(section)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore Block
                  </button>
                </div>
              ))}
            </div>
          )
        ) : sections.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center">
            <h3 className="font-serif text-xl font-bold text-stone-900">
              No Showcase Blocks Yet
            </h3>
            <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">
              Create your first zigzag showcase block with a framed dish photo
              and four highlighted menu items.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-amber-700"
            >
              <Plus className="h-4 w-4" /> Create First Block
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {sections.map((section, idx) => (
              <ShowcaseSectionCard
                key={section.id}
                section={section}
                index={idx}
                onEdit={openEdit}
                onToggleActive={handleToggle}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}

        {editorState && (
          <ShowcaseEditorModal
            editingId={editorState.editingId}
            initialForm={editorState.form}
            onClose={() => setEditorState(null)}
            onSaved={() => {
              const wasEditing = Boolean(editorState.editingId);
              setEditorState(null);
              refetch();
              alert.success(
                wasEditing ? "Block Updated" : "Block Created",
                "Your showcase changes are saved.",
              );
            }}
          />
        )}
      </div>
    </div>
  );
}