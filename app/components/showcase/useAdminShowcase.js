"use client";

import { useState, useEffect, useCallback } from "react";
import { useApi } from "@/hook/useApi";

export default function useAdminShowcase() {
  const [sections, setSections] = useState([]);
  const [trashedSections, setTrashedSections] = useState([]);
  const { request, isLoading: loading, error } = useApi();

  const fetchSections = useCallback(async () => {
    try {
      const [activeRes, trashRes] = await Promise.all([
        request({ url: "/menu/showcase/admin", method: "GET" }),
        request({ url: "/menu/showcase/trash", method: "GET" }),
      ]);
      setSections(activeRes?.data || []);
      setTrashedSections(trashRes?.data || []);
    } catch {
      // Error state is automatically populated by useApi
    }
  }, [request]);

  useEffect(() => {
    fetchSections();
  }, [fetchSections]);

  const toggleVisibility = async (section) => {
    await request({
      url: `/menu/showcase/${section.id}`,
      method: "PUT",
      data: { isActive: !section.isActive },
    });
    await fetchSections();
  };

  const deleteSection = async (id) => {
    await request({
      url: `/menu/showcase/${id}`,
      method: "DELETE",
    });
    await fetchSections();
  };

  const restoreSection = async (id) => {
    await request({
      url: `/menu/showcase/${id}/restore`,
      method: "PATCH",
    });
    await fetchSections();
  };

  return {
    sections,
    trashedSections,
    loading,
    error,
    refetch: fetchSections,
    toggleVisibility,
    deleteSection,
    restoreSection,
  };
}