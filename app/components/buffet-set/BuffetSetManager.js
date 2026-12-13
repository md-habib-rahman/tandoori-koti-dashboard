"use client";

import { useState } from "react";
import {
  Plus,
  Loader2,
  CalendarRange,
  Trash2,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { alert } from "@/lib/alert";
import useAdminBuffetSets from "./useAdminBuffetSets";
import {
  createEmptyBuffetSetForm,
  mapBuffetSetToForm,
} from "./buffetSetMappers";
import RotationConfigBar from "./RotationConfigBar";
import BuffetSetCard from "./BuffetSetCard";
import BuffetSetEditorModal from "./BuffetSetEditorModal";

export default function BuffetSetManager() {
  const {
    sets,
    trashedSets,
    config,
    regularDishes,
    loading,
    error,
    refetch,
    updateAnchorDate,
    toggleVisibility,
    deleteSet,
    restoreSet,
  } = useAdminBuffetSets();

  const [view, setView] = useState("active"); // "active" | "trash"
  const [editorState, setEditorState] = useState(null);

  const rotatingSets = sets.filter((s) => s.type === "ROTATING");
  const weekendSpecials = sets.filter((s) => s.type === "WEEKEND_SPECIAL");
  const liveRotatingSet = rotatingSets.find(
    (s) => s.id === config?.activeRotatingSetId,
  );

  const openCreateRotating = () => {
    setEditorState({
      editingId: null,
      form: createEmptyBuffetSetForm("ROTATING", rotatingSets.length + 1),
    });
  };

  const openCreateWeekend = () => {
    setEditorState({
      editingId: null,
      form: createEmptyBuffetSetForm("WEEKEND_SPECIAL", 1),
    });
  };

  const openEdit = (set) => {
    setEditorState({
      editingId: set.id,
      form: mapBuffetSetToForm(set),
    });
  };

  const handleToggle = async (set) => {
    try {
      const next = !set.isActive;
      await toggleVisibility(set);
      alert.toast(
        next ? `"${set.nameEn}" activated` : `"${set.nameEn}" paused`,
        "success",
      );
    } catch (err) {
      alert.error(
        "Update Failed",
        err?.response?.data?.error || "Could not update buffet set status.",
      );
    }
  };

  const handleDelete = async (set) => {
    const result = await alert.confirm({
      title: `Move "${set.nameEn}" to Trash?`,
      text: "You can restore this buffet set anytime from the Trash tab.",
      confirmText: "Move to Trash",
      cancelText: "Cancel",
    });
    if (!result.isConfirmed) return;

    try {
      await deleteSet(set.id);
      alert.toast(`"${set.nameEn}" moved to trash`, "success");
    } catch (err) {
      alert.error(
        "Delete Failed",
        err?.response?.data?.error || "Could not delete buffet set.",
      );
    }
  };

  const handleRestore = async (set) => {
    try {
      await restoreSet(set.id);
      alert.success("Restored", `"${set.nameEn}" is active again.`);
    } catch (err) {
      alert.error(
        "Restore Failed",
        err?.response?.data?.error || "Could not restore buffet set.",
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
              <CalendarRange className="h-3.5 w-3.5 text-amber-600" />
              Weekly Rotating Buffet &amp; Sunday Special
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-stone-900">
              Buffet Rotation Manager
            </h1>
            <p className="max-w-xl text-sm text-stone-600">
              Configure rotating Monday–Saturday buffet sets and your Sunday
              special menu. Active sets rotate automatically every ISO week.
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
                Active ({sets.length})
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
                Trash ({trashedSets.length})
              </button>
            </div>

            {view === "active" && (
              <>
                {weekendSpecials.length === 0 && (
                  <button
                    type="button"
                    onClick={openCreateWeekend}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
                  >
                    <Sparkles className="h-4 w-4 text-amber-600" />
                    Add Sunday Special
                  </button>
                )}

                <button
                  type="button"
                  onClick={openCreateRotating}
                  className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-amber-700"
                >
                  <Plus className="h-4 w-4" />
                  New Rotating Set
                </button>
              </>
            )}
          </div>
        </div>

        {/* Rotation Anchor Week Banner */}
        {view === "active" && (
          <RotationConfigBar
            config={config}
            activeSetName={liveRotatingSet?.nameEn}
            onSaveAnchor={updateAnchorDate}
          />
        )}

        {/* Content Area */}
        {loading ? (
          <div className="flex items-center justify-center py-24 text-sm text-stone-500">
            <Loader2 className="mr-2.5 h-5 w-5 animate-spin text-amber-600" />
            Loading buffet sets...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
            {error}
          </div>
        ) : view === "trash" ? (
          trashedSets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center text-sm text-stone-500">
              Trash is empty. Soft-deleted buffet sets will appear here.
            </div>
          ) : (
            <div className="space-y-3">
              {trashedSets.map((set) => (
                <div
                  key={set.id}
                  className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div>
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold text-stone-600">
                      {set.type === "WEEKEND_SPECIAL"
                        ? "Sunday Special"
                        : `Rotating Set #${set.rotationOrder}`}
                    </span>
                    <h3 className="mt-1 font-serif text-lg font-bold text-stone-800">
                      {set.nameEn}{" "}
                      <span className="font-sans text-sm font-normal text-stone-500">
                        / {set.nameFi}
                      </span>
                    </h3>
                    <p className="text-xs text-stone-400">
                      Deleted on {new Date(set.deletedAt).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRestore(set)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-600 hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Restore Set
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-8">
            {/* Sunday Special Section */}
            {weekendSpecials.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xs font-bold tracking-wider text-amber-800 uppercase">
                  Sunday Special Buffet (Every Sunday)
                </h2>
                <div className="space-y-4">
                  {weekendSpecials.map((set) => (
                    <BuffetSetCard
                      key={set.id}
                      set={set}
                      isLiveThisWeek={set.isActive}
                      onEdit={openEdit}
                      onToggleActive={handleToggle}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Rotating Sets Section */}
            <section className="space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-stone-600 uppercase">
                Monday – Saturday Rotating Sets ({rotatingSets.length})
              </h2>

              {rotatingSets.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-14 text-center">
                  <h3 className="font-serif text-xl font-bold text-stone-900">
                    No Rotating Buffet Sets Yet
                  </h3>
                  <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">
                    Create Set 1, Set 2, and Set 3 with Monday–Saturday menus so
                    your weekly buffet rotates automatically.
                  </p>
                  <button
                    type="button"
                    onClick={openCreateRotating}
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    <Plus className="h-4 w-4" /> Create Set 1
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  {rotatingSets.map((set) => (
                    <BuffetSetCard
                      key={set.id}
                      set={set}
                      isLiveThisWeek={set.id === config?.activeRotatingSetId}
                      onEdit={openEdit}
                      onToggleActive={handleToggle}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {editorState && (
          <BuffetSetEditorModal
            editingId={editorState.editingId}
            initialForm={editorState.form}
            regularDishes={regularDishes}
            onClose={() => setEditorState(null)}
            onSaved={() => {
              const wasEditing = Boolean(editorState.editingId);
              setEditorState(null);
              refetch();
              alert.success(
                wasEditing ? "Buffet Set Updated" : "Buffet Set Created",
                "Your weekly buffet rotation has been saved.",
              );
            }}
          />
        )}
      </div>
    </div>
  );
}
