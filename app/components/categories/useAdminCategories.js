"use client";

import { useState, useEffect, useCallback } from "react";
import { useApi } from "@/hook/useApi";

export default function useAdminCategories() {
  const [categories, setCategories] = useState([]);
  const [trashedCategories, setTrashedCategories] = useState([]);
  const { request, isLoading: loading, error } = useApi();

  const fetchCategories = useCallback(async () => {
    try {
      const [activeRes, trashRes] = await Promise.all([
        request({ url: "/menu/categories/admin", method: "GET" }),
        request({ url: "/menu/categories/trash", method: "GET" }),
      ]);
      setCategories(activeRes?.data || []);
      setTrashedCategories(trashRes?.data || []);
    } catch {
      // Error handled by useApi
    }
  }, [request]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const toggleVisibility = async (category) => {
    await request({
      url: `/menu/categories/${category.id}`,
      method: "PUT",
      data: { isActive: !category.isActive },
    });
    await fetchCategories();
  };

  const deleteCategory = async (id) => {
    await request({
      url: `/menu/categories/${id}`,
      method: "DELETE",
    });
    await fetchCategories();
  };

  const restoreCategory = async (id) => {
    await request({
      url: `/menu/categories/${id}/restore`,
      method: "PATCH",
    });
    await fetchCategories();
  };

  return {
    categories,
    trashedCategories,
    loading,
    error,
    refetch: fetchCategories,
    toggleVisibility,
    deleteCategory,
    restoreCategory,
  };
}