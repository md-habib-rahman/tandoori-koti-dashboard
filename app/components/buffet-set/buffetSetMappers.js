export const createEmptyBuffetSetForm = (type = "ROTATING", nextOrder = 1) => ({
  type,
  nameEn:
    type === "WEEKEND_SPECIAL" ? "Sunday Special Buffet" : `Set ${nextOrder}`,
  nameFi:
    type === "WEEKEND_SPECIAL"
      ? "Sunnuntain erikoisbuffet"
      : `Setti ${nextOrder}`,
  rotationOrder: nextOrder,
  isActive: true,
  dishIds: [],
});

export const mapBuffetSetToForm = (set) => ({
  type: set.type,
  nameEn: set.nameEn || "",
  nameFi: set.nameFi || "",
  rotationOrder: set.rotationOrder ?? 1,
  isActive: Boolean(set.isActive),
  dishIds: (set.dishes || []).map((dish) => dish.id),
});
