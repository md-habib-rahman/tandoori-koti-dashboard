"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useApi } from "@/hook/useApi"; // Adjust path to your useApi hook

const PAGE_SIZE = 8;

export default function useRegularMenuPicker() {
  const { request, isLoading, error } = useApi();
  const [allDishes, setAllDishes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const fetchRegularDishes = useCallback(async () => {
    try {
      const res = await request({
        url: "/menu/regular",
        method: "GET",
      });

      let items = [];
      if (Array.isArray(res)) items = res;
      else if (Array.isArray(res?.data)) items = res.data;
      else if (Array.isArray(res?.dishes)) items = res.dishes;

      setAllDishes(items);
    } catch {
      // Error state is handled by useApi
    }
  }, [request]);

  useEffect(() => {
    fetchRegularDishes();
  }, [fetchRegularDishes]);

  // Unique categories extracted from regular dishes
  const categories = useMemo(() => {
    const map = new Map();
    allDishes.forEach((d) => {
      const key = d.categoryEn || d.category;
      const fi = d.categoryFi || key;
      if (key && !map.has(key)) {
        map.set(key, fi);
      }
    });
    return [
      { id: "ALL", label: "All Categories" },
      ...Array.from(map.entries()).map(([en, fi]) => ({
        id: en,
        label: fi && fi !== en ? `${en} (${fi})` : en,
      })),
    ];
  }, [allDishes]);

  // Filter by selected category + search text
  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allDishes.filter((d) => {
      const cat = d.categoryEn || d.category;
      if (selectedCategory !== "ALL" && cat !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        d.nameEn?.toLowerCase().includes(q) ||
        d.nameFi?.toLowerCase().includes(q) ||
        d.preparationEn?.toLowerCase().includes(q) ||
        d.preparationFi?.toLowerCase().includes(q)
      );
    });
  }, [allDishes, selectedCategory, searchQuery]);

  // Reset to page 1 whenever filter or search changes
  const handleCategoryChange = (catId) => {
    setSelectedCategory(catId);
    setPage(1);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(filteredDishes.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedDishes = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredDishes.slice(start, start + PAGE_SIZE);
  }, [filteredDishes, safePage]);

  return {
    isLoading,
    error,
    categories,
    selectedCategory,
    setSelectedCategory: handleCategoryChange,
    searchQuery,
    setSearchQuery: handleSearchChange,
    page: safePage,
    setPage,
    totalPages,
    totalFiltered: filteredDishes.length,
    paginatedDishes,
    refetch: fetchRegularDishes,
  };
}
