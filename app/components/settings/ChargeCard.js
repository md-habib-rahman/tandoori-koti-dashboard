"use client";

import { Banknote } from "lucide-react";

export default function ChargeCard({ charge, settings, onChange }) {
  const Icon = charge.icon;
  const enabled = settings[charge.enabledField];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-amber-300 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
            <Icon className="h-5 w-5 text-amber-700" />
          </div>

          <div>
            <h3 className="font-semibold text-slate-900">{charge.title}</h3>
            <p className="mt-1 text-sm leading-5 text-slate-500">
              {charge.description}
            </p>
          </div>
        </div>

        <label className="flex shrink-0 cursor-pointer items-center gap-2">
          <span
            className={`text-xs font-semibold ${
              enabled ? "text-emerald-700" : "text-slate-500"
            }`}
          >
            {enabled ? "Enabled" : "Disabled"}
          </span>

          <input
            type="checkbox"
            className="toggle toggle-success"
            checked={enabled}
            onChange={(event) =>
              onChange(charge.enabledField, event.target.checked)
            }
            aria-label={`Enable ${charge.title}`}
          />
        </label>
      </div>

      <div className="mt-5">
        <label
          htmlFor={charge.amountField}
          className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-600 uppercase"
        >
          {charge.unitLabel}
        </label>

        <div className="relative">
          <Banknote className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            id={charge.amountField}
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            placeholder={charge.placeholder}
            value={settings[charge.amountField]}
            onChange={(event) =>
              onChange(charge.amountField, event.target.value)
            }
            disabled={!enabled}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm font-medium text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20 disabled:cursor-not-allowed disabled:opacity-45"
          />
        </div>

        <p className="mt-2 text-xs text-slate-500">
          {enabled
            ? "Enter a non-negative amount (decimals supported, e.g. 4.90)."
            : "Enable this charge to configure its amount."}
        </p>
      </div>
    </section>
  );
}
