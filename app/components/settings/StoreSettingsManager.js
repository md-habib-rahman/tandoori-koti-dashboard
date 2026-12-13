"use client";

import { Calculator, Check, LoaderCircle, RefreshCw, Save } from "lucide-react";
import { CHARGES } from "./settingsMappers";
import useAdminSettings from "./useAdminSettings";
import SettingsStatusBar from "./SettingsStatusBar";
import ChargeCard from "./ChargeCard";
import BuffetPricingSection from "./BuffetPricingSection";

export default function StoreSettingsManager() {
  const {
    settings,
    hasChanges,
    isLoading,
    isFetching,
    isSaving,
    loadSettings,
    updateField,
    saveSettings,
  } = useAdminSettings();

  const handleSubmit = async (event) => {
    event.preventDefault();
    await saveSettings();
  };

  if (isFetching) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex items-center gap-3 text-slate-500">
          <LoaderCircle className="h-5 w-5 animate-spin text-amber-600" />
          <span>Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-amber-700 uppercase">
              <Calculator className="h-4 w-4 text-amber-600" />
              Store Configuration
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Charges &amp; Buffet Pricing
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
              Manage delivery availability, order fees, taxes, and daily lunch
              buffet prices.
            </p>
          </div>

          <button
            type="button"
            onClick={loadSettings}
            disabled={isLoading || isSaving}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-amber-400 hover:text-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className="h-4 w-4" />
            Refresh
          </button>
        </div>

        {/* Status Summary & Master Delivery Toggle */}
        <SettingsStatusBar
          settings={settings}
          onToggleDelivery={(checked) =>
            updateField("isEnableDelivery", checked)
          }
        />

        {/* Settings Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Order Charges & Fees */}
          <section className="space-y-4">
            <div>
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Order Fees &amp; Taxes
              </h2>
              <p className="text-sm text-slate-500">
                Enable or disable charges applied during customer checkout.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {CHARGES.map((charge) => (
                <ChargeCard
                  key={charge.key}
                  charge={charge}
                  settings={settings}
                  onChange={updateField}
                />
              ))}
            </div>
          </section>

          {/* Lunch Buffet Pricing */}
          <BuffetPricingSection settings={settings} onChange={updateField} />

          {/* Sticky Save Bar */}
          <div className="sticky bottom-4 z-10 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur-xs sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <p className="text-sm font-bold text-slate-900">
                {hasChanges ? "Unsaved changes" : "All changes saved"}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                {hasChanges
                  ? "Save your changes to apply them across checkout and buffet menus."
                  : "Your current form matches the saved store settings."}
              </p>
            </div>

            <button
              type="submit"
              disabled={!hasChanges || isSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {isSaving ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : hasChanges ? (
                <Save className="h-4 w-4" />
              ) : (
                <Check className="h-4 w-4" />
              )}

              {isSaving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
