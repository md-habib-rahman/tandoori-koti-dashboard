"use client";

import { useState, useEffect } from "react";
import { CalendarClock, Check, Loader2 } from "lucide-react";
import { alert } from "@/lib/alert";

export default function RotationConfigBar({
  config,
  activeSetName,
  onSaveAnchor,
}) {
  const [dateInput, setDateInput] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (config?.anchorMondayDate) {
      setDateInput(config.anchorMondayDate.slice(0, 10));
    }
  }, [config]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!dateInput) return;
    try {
      setSaving(true);
      await onSaveAnchor(dateInput);
      alert.toast("Rotation cycle anchor week updated", "success");
    } catch (err) {
      alert.error(
        "Update Failed",
        err?.response?.data?.error || "Could not update anchor week.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-5 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-600 text-white">
          <CalendarClock className="h-5 w-5" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wider text-amber-900 uppercase">
              Current ISO Week #{config?.currentIsoWeek ?? "—"}
            </span>
            {activeSetName && (
              <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                Live Now: {activeSetName}
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-stone-700">
            Set 1 starts on the Monday of{" "}
            <strong>Week #{config?.anchorIsoWeek ?? "—"}</strong> (
            {dateInput || "—"}) and rotates forward weekly.
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="flex items-center gap-2">
        <label className="sr-only" htmlFor="anchor-monday">
          Set 1 Start Monday
        </label>
        <input
          id="anchor-monday"
          type="date"
          value={dateInput}
          onChange={(e) => setDateInput(e.target.value)}
          className="rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 focus:border-amber-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-xl bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Check className="h-3.5 w-3.5" />
          )}
          Set Cycle Start
        </button>
      </form>
    </div>
  );
}
