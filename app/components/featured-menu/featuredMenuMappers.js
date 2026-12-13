export const createEmptyFeaturedDish = (index = 0) => ({
  regularMenuId: null,
  imageUrl: null,
  nameEn: "",
  nameFi: "",
  descEn: "",
  descFi: "",
  price: "",
  featured: false,
  sortOrder: index + 1,
});

export const createEmptyFeaturedCategoryForm = (nextOrder = 1) => ({
  slug: "",
  nameEn: "",
  nameFi: "",
  sortOrder: nextOrder,
  isActive: true,
  items: [
    createEmptyFeaturedDish(0),
    createEmptyFeaturedDish(1),
    createEmptyFeaturedDish(2),
    createEmptyFeaturedDish(3),
  ],
});

export const mapFeaturedCategoryToForm = (category) => {
  const mappedItems = (category.items || []).map((item, idx) => ({
    regularMenuId: item.regularMenuId || null,
    imageUrl: item.imageUrl || null,
    nameEn: item.name?.en || "",
    nameFi: item.name?.fi || "",
    descEn: item.desc?.en || "",
    descFi: item.desc?.fi || "",
    price: item.price ?? "",
    featured: Boolean(item.featured),
    sortOrder: item.sortOrder ?? idx + 1,
  }));

  while (mappedItems.length < 4) {
    mappedItems.push(createEmptyFeaturedDish(mappedItems.length));
  }

  return {
    slug: category.slug || "",
    nameEn: category.name?.en || "",
    nameFi: category.name?.fi || "",
    sortOrder: category.sortOrder ?? 1,
    isActive: Boolean(category.isActive),
    items: mappedItems,
  };
};