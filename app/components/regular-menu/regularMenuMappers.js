export const ITEMS_PER_PAGE = 7;

// Must match backend limits (utils/servingFields.js & utils/chefPickFields.js)
export const MAX_SERVINGS = 20;
export const MAX_LABEL_LENGTH = 60;
export const SERVING_SHORTCUTS = [1, 2, 3, 4];
export const MAX_CHEF_PICKS = 6;
export const MAX_TAG_LENGTH = 40;

export const createEmptyDishForm = (defaultCategory = null) => ({
  categoryId: defaultCategory?.id || "",
  categoryEn: defaultCategory?.nameEn || "",
  categoryFi: defaultCategory?.nameFi || "",
  nameFi: "",
  nameEn: "",
  preparationFi: "",
  preparationEn: "",
  storyFi: "",
  storyEn: "",
  price: "",
  servings: "",
  portionLabelEn: "",
  portionLabelFi: "",
  isChefPick: false,
  chefPickOrder: "",
  chefTagEn: "",
  chefTagFi: "",
});

export const mapDishToForm = (item, categories = []) => {
  // Resolve categoryId even for older rows that only had categoryEn stored
  const matchedCategory =
    categories.find((c) => c.id === item.categoryId) ||
    categories.find((c) => c.nameEn === item.categoryEn);

  return {
    categoryId: matchedCategory?.id || item.categoryId || "",
    categoryEn: matchedCategory?.nameEn || item.categoryEn || "",
    categoryFi: matchedCategory?.nameFi || item.categoryFi || "",
    nameFi: item.nameFi || "",
    nameEn: item.nameEn || "",
    preparationFi: item.preparationFi || "",
    preparationEn: item.preparationEn || "",
    storyFi: item.storyFi || "",
    storyEn: item.storyEn || "",
    price:
      item.price !== undefined && item.price !== null
        ? item.price.toString()
        : "",
    servings:
      item.servings !== undefined && item.servings !== null
        ? String(item.servings)
        : "",
    portionLabelEn: item.portionLabelEn || "",
    portionLabelFi: item.portionLabelFi || "",
    isChefPick: Boolean(item.isChefPick),
    chefPickOrder:
      item.chefPickOrder !== undefined && item.chefPickOrder !== null
        ? String(item.chefPickOrder)
        : "",
    chefTagEn: item.chefTagEn || "",
    chefTagFi: item.chefTagFi || "",
  };
};
