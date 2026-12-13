"use client";

import { useState, useEffect, useCallback } from "react";
import { useApi } from "@/hook/useApi";

export default function useAdminBuffetSets() {
  const [sets, setSets] = useState([]);
  const [trashedSets, setTrashedSets] = useState([]);
  const [config, setConfig] = useState(null);
  const [regularDishes, setRegularDishes] = useState([]);
  const { request, isLoading: loading, error } = useApi();

  const fetchAll = useCallback(async () => {
    try {
      const [activeRes, trashRes, dishesRes] = await Promise.all([
        request({ url: "/menu/buffet-sets/admin", method: "GET" }),
        request({ url: "/menu/buffet-sets/trash", method: "GET" }),
        request({ url: "/menu/regular", method: "GET" }),
      ]);

      setSets(activeRes?.data || []);
      setConfig(activeRes?.config || null);
      setTrashedSets(trashRes?.data || []);
      setRegularDishes(dishesRes?.data || []);
    } catch {
      // Error state handled by useApi
    }
  }, [request]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const updateAnchorDate = async (anchorMondayDate) => {
    await request({
      url: "/menu/buffet-sets/config",
      method: "PUT",
      data: { anchorMondayDate },
    });
    await fetchAll();
  };

  const toggleVisibility = async (set) => {
    await request({
      url: `/menu/buffet-sets/${set.id}`,
      method: "PUT",
      data: { isActive: !set.isActive },
    });
    await fetchAll();
  };

  const deleteSet = async (id) => {
    await request({
      url: `/menu/buffet-sets/${id}`,
      method: "DELETE",
    });
    await fetchAll();
  };

  const restoreSet = async (id) => {
    await request({
      url: `/menu/buffet-sets/${id}/restore`,
      method: "PATCH",
    });
    await fetchAll();
  };

  return {
    sets,
    trashedSets,
    config,
    regularDishes,
    loading,
    error,
    refetch: fetchAll,
    updateAnchorDate,
    toggleVisibility,
    deleteSet,
    restoreSet,
  };
}
