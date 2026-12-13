"use client";

import { Truck } from "lucide-react";
import { CHARGES } from "./settingsMappers";

export default function SettingsStatusBar({ settings, onToggleDelivery }) {
  return (
    <div className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
      {/* Master Delivery Switch */}
      <label
        className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 transition ${
          settings.isEnableDelivery
            ? "border-emerald-300 bg-emerald-50/80 shadow-xs"
            : "border-slate-200 bg-white hover:border-amber-300"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs font-semibold text-slate-600">
            Delivery Service
          </p>
          <Truck
            className={`h-4 w-4 ${
              settings.isEnableDelivery ? "text-emerald-600" : "text-slate-400"
            }`}
          />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span
            className={`text-sm font-bold ${
              settings.isEnableDelivery ? "text-emerald-700" : "text-slate-500"
            }`}
          >
            {settings.isEnableDelivery ? "Enabled" : "Disabled"}
          </span>

          <input
            type="checkbox"
            className="toggle toggle-success toggle-sm"
            checked={settings.isEnableDelivery}
            onChange={(e) => onToggleDelivery(e.target.checked)}
            aria-label="Enable delivery service"
          />
        </div>
      </label>

      {/* Active Charge Badges */}
      {CHARGES.map((charge) => {
        const enabled = settings[charge.enabledField];
        const amount = settings[charge.amountField];

        return (
          <div
            key={charge.key}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4"
          >
            <p className="truncate text-xs font-semibold text-slate-500">
              {charge.title}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    enabled ? "bg-emerald-500" : "bg-slate-300"
                  }`}
                />
                <span
                  className={`text-sm font-bold ${
                    enabled ? "text-emerald-700" : "text-slate-500"
                  }`}
                >
                  {enabled ? "Active" : "Inactive"}
                </span>
              </div>

              {enabled && amount !== "" && (
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {Number(amount).toFixed(2)}
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
