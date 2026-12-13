"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { useApi } from "@/hook/useApi";
import { ITEMS_PER_PAGE } from "./regularMenuMappers";

export default function useAdminRegularMenu() {
  const { request } = useApi();

  const [items, setItems] = useState([]);
  const [trashedItems, setTrashedItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const [dishesRes, trashRes, catsRes] = await Promise.all([
        request({ method: "GET", url: "/menu/regular" }),
        request({ method: "GET", url: "/menu/regular/trash" }),
        request({ method: "GET", url: "/menu/categories" }),
      ]);

      setItems(dishesRes?.data || []);
      setTrashedItems(trashRes?.data || []);
      setCategories(catsRes?.data || []);
    } catch (err) {
      console.error("Failed to load regular menu data:", err);
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (
        selectedCategory !== "ALL" &&
        item.categoryEn !== selectedCategory &&
        item.categoryId !== selectedCategory
      ) {
        return false;
      }

      if (!query) return true;
      return (
        item.nameEn?.toLowerCase().includes(query) ||
        item.nameFi?.toLowerCase().includes(query) ||
        item.categoryEn?.toLowerCase().includes(query) ||
        item.categoryFi?.toLowerCase().includes(query) ||
        item.preparationEn?.toLowerCase().includes(query) ||
        item.preparationFi?.toLowerCase().includes(query) ||
        item.storyEn?.toLowerCase().includes(query) ||
        item.storyFi?.toLowerCase().includes(query) ||
        item.portionLabelEn?.toLowerCase().includes(query) ||
        item.portionLabelFi?.toLowerCase().includes(query)
      );
    });
  }, [items, searchQuery, selectedCategory]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredItems.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredItems.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredItems, safePage]);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setCurrentPage(1);
  };

  const handleCategoryFilterChange = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const deleteDish = async (id) => {
    await request({ method: "DELETE", url: `/menu/regular/${id}` });
    await fetchAll();
  };

  const restoreDish = async (id) => {
    await request({ method: "PATCH", url: `/menu/regular/${id}/restore` });
    await fetchAll();
  };

  return {
    items,
    trashedItems,
    categories,
    loading,
    searchQuery,
    setSearchQuery: handleSearchChange,
    selectedCategory,
    setSelectedCategory: handleCategoryFilterChange,
    currentPage: safePage,
    setCurrentPage,
    totalPages,
    totalFiltered: filteredItems.length,
    paginatedItems,
    refetch: fetchAll,
    deleteDish,
    restoreDish,
  };
}