// Match these to your existing Multer upload route
export const UPLOAD_PATH = "/upload";
export const UPLOAD_FIELD_NAME = "image";

export const createEmptyDish = (index = 0) => ({
  nameEn: "",
  nameFi: "",
  descEn: "",
  descFi: "",
  price: "",
  featured: false,
  sortOrder: index + 1,
});

export const createEmptySectionForm = (nextOrder = 1) => ({
  slug: "",
  tagEn: "",
  tagFi: "",
  titleEn: "",
  titleFi: "",
  descEn: "",
  descFi: "",
  imageUrl: "",
  altEn: "",
  altFi: "",
  sortOrder: nextOrder,
  isActive: true,
  items: [
    createEmptyDish(0),
    createEmptyDish(1),
    createEmptyDish(2),
    createEmptyDish(3),
  ],
});

export const mapSectionToForm = (section) => {
  const mappedItems = (section.items || []).map((item, idx) => ({
    nameEn: item.name?.en || "",
    nameFi: item.name?.fi || "",
    descEn: item.desc?.en || "",
    descFi: item.desc?.fi || "",
    price: item.price ?? "",
    featured: Boolean(item.featured),
    sortOrder: item.sortOrder ?? idx + 1,
  }));

  while (mappedItems.length < 4) {
    mappedItems.push(createEmptyDish(mappedItems.length));
  }

  return {
    slug: section.slug || "",
    tagEn: section.tag?.en || "",
    tagFi: section.tag?.fi || "",
    titleEn: section.title?.en || "",
    titleFi: section.title?.fi || "",
    descEn: section.desc?.en || "",
    descFi: section.desc?.fi || "",
    imageUrl: section.image || "",
    altEn: section.alt?.en || "",
    altFi: section.alt?.fi || "",
    sortOrder: section.sortOrder ?? 1,
    isActive: Boolean(section.isActive),
    items: mappedItems,
  };
};
