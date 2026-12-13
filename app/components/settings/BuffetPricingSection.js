"use client";

import { Euro } from "lucide-react";
import { BUFFET_PRICES } from "./settingsMappers";

export default function BuffetPricingSection({ settings, onChange }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          Lunch Buffet Pricing
        </h2>
        <p className="text-sm text-slate-500">
          Configure dine-in weekday, Sunday special, child, and takeaway buffet
          rates in EUR (€).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {BUFFET_PRICES.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.key}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-amber-300 sm:p-6"
            >
              <div className="flex items-start gap-3">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <Icon className="h-5 w-5 text-amber-700" />
                </div>

                <div>
                  <h3 className="font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-sm leading-5 text-slate-500">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor={item.field}
                  className="mb-1.5 block text-xs font-semibold tracking-wider text-slate-600 uppercase"
                >
                  Price (€ EUR)
                </label>

                <div className="relative">
                  <Euro className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    id={item.field}
                    type="number"
                    min="0"
                    step="0.01"
                    inputMode="decimal"
                    placeholder={item.placeholder}
                    value={settings[item.field]}
                    onChange={(event) =>
                      onChange(item.field, event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-4 pl-10 text-sm font-semibold text-slate-900 transition outline-none placeholder:text-slate-400 focus:border-amber-600 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
