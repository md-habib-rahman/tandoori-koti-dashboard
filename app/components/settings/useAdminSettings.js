"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useApi } from "@/hook/useApi";
import { alert } from "@/lib/alert";
import {
  INITIAL_SETTINGS,
  CHARGES,
  BUFFET_PRICES,
  normalizeSettingsFromApi,
  buildSettingsPayload,
} from "./settingsMappers";

export default function useAdminSettings() {
  const { request, isLoading } = useApi();

  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [initialSettings, setInitialSettings] = useState(INITIAL_SETTINGS);
  const [isFetching, setIsFetching] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const hasChanges = useMemo(
    () => JSON.stringify(settings) !== JSON.stringify(initialSettings),
    [settings, initialSettings],
  );

  const loadSettings = useCallback(async () => {
    setIsFetching(true);
    try {
      const response = await request({
        method: "GET",
        url: "/settings",
      });
      const normalized = normalizeSettingsFromApi(response?.data ?? response);
      setSettings(normalized);
      setInitialSettings(normalized);
    } catch (error) {
      alert.error(
        "Unable to load settings",
        error.response?.data?.error ||
          "Please check your connection and try again.",
      );
    } finally {
      setIsFetching(false);
    }
  }, [request]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateField = useCallback((field, value) => {
    setSettings((current) => ({
      ...current,
      [field]: value,
    }));
  }, []);

  const validateForm = () => {
    for (const charge of CHARGES) {
      const enabled = settings[charge.enabledField];
      const value = settings[charge.amountField];

      if (!enabled) continue;

      if (value === "" || value === null || value === undefined) {
        alert.error(
          `${charge.title} amount required`,
          `Enter an amount before enabling ${charge.title.toLowerCase()}.`,
        );
        return false;
      }

      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 0) {
        alert.error(
          "Invalid amount",
          `${charge.title} must be a non-negative number.`,
        );
        return false;
      }
    }

    for (const item of BUFFET_PRICES) {
      const value = settings[item.field];
      if (value === "" || value === null || value === undefined) continue;

      const amount = Number(value);
      if (!Number.isFinite(amount) || amount < 0) {
        alert.error(
          "Invalid buffet price",
          `${item.title} must be a non-negative number or left blank.`,
        );
        return false;
      }
    }

    return true;
  };

  const saveSettings = async () => {
    if (!validateForm()) return false;

    const confirmed = await alert.confirm({
      title: "Save store settings?",
      text: "These changes will update checkout fees, delivery availability, and buffet pricing.",
      confirmText: "Save Changes",
      cancelText: "Cancel",
    });

    if (!confirmed.isConfirmed) return false;

    setIsSaving(true);
    try {
      const payload = buildSettingsPayload(settings);
      const response = await request({
        method: "PUT",
        url: "/settings/admin",
        data: payload,
      });

      const normalized = normalizeSettingsFromApi(response?.data ?? response);
      setSettings(normalized);
      setInitialSettings(normalized);

      alert.success(
        "Settings saved",
        "Your store charges and buffet pricing have been updated.",
      );
      return true;
    } catch (error) {
      alert.error(
        "Save failed",
        error.response?.data?.error ||
          "Unable to save settings. Please try again.",
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  return {
    settings,
    hasChanges,
    isLoading,
    isFetching,
    isSaving,
    loadSettings,
    updateField,
    saveSettings,
  };
}
