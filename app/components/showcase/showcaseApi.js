import axios from "axios";

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";

// Match these to your existing Multer upload route
const UPLOAD_ENDPOINT = `${API_BASE}/upload`;
const UPLOAD_FIELD_NAME = "image";

const getAuthConfig = () => {
  if (typeof window === "undefined") return {};
  const token = localStorage.getItem("token");
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
};

export const showcaseApi = {
  async getAllAdmin() {
    const res = await axios.get(
      `${API_BASE}/menu/showcase/admin`,
      getAuthConfig(),
    );
    return res.data?.data || [];
  },

  async create(payload) {
    const res = await axios.post(
      `${API_BASE}/menu/showcase`,
      payload,
      getAuthConfig(),
    );
    return res.data?.data;
  },

  async update(id, payload) {
    const res = await axios.put(
      `${API_BASE}/menu/showcase/${id}`,
      payload,
      getAuthConfig(),
    );
    return res.data?.data;
  },

  async remove(id) {
    await axios.delete(`${API_BASE}/menu/showcase/${id}`, getAuthConfig());
  },

  async uploadImage(file) {
    const formData = new FormData();
    formData.append(UPLOAD_FIELD_NAME, file);
    const res = await axios.post(UPLOAD_ENDPOINT, formData, getAuthConfig());
    return res.data?.url;
  },
};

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
