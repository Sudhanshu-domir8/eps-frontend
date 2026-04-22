import API from "@/services/api";

export type Product = {
  id: string | number;
  name: string;
  price: number;
  description?: string | null;
  raw?: any;
};

export type ProductPayload = {
  name: string;
  price: number;
  description?: string;
};

const extractPayload = (res: any) => {
  if (res === undefined || res === null) return null;
  if (res?.data !== undefined) return res.data;
  return res;
};

const toArray = (payload: any): any[] => {
  if (!payload && payload !== 0) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.result)) return payload.result;
  if (Array.isArray(payload?.data?.content)) return payload.data.content;
  return [];
};

const normalizeProduct = (raw: any): Product => {
  const id = raw?.id ?? raw?.productId ?? raw?.product_id ?? raw?.pk ?? null;
  const name = raw?.name ?? raw?.productName ?? raw?.product_name ?? "";
  const price =
    Number(raw?.price ?? raw?.basePrice ?? raw?.base_price ?? raw?.amount ?? 0) || 0;
  const description = raw?.description ?? raw?.desc ?? raw?.details ?? null;

  return {
    id: id ?? Math.random().toString(36).slice(2, 9),
    name,
    price,
    description,
    raw,
  };
};

export const getProducts = async (): Promise<Product[]> => {
  try {
    const res = await API.get("/api/admin/products");
    const payload = extractPayload(res);
    const items = toArray(payload);
    if (items.length === 0 && payload && typeof payload === "object" && !Array.isArray(payload)) {
      // maybe single object returned
      return [normalizeProduct(payload)];
    }
    return items.map(normalizeProduct);
  } catch (err) {
    throw err;
  }
};

export const getProductById = async (id: string | number): Promise<Product | null> => {
  try {
    const res = await API.get(`/api/admin/products/${id}`);
    const payload = extractPayload(res);
    if (!payload) return null;
    return normalizeProduct(payload);
  } catch (err) {
    throw err;
  }
};

export const createProduct = async (payload: ProductPayload): Promise<Product> => {
  try {
    const res = await API.post("/api/admin/products", payload);
    const data = extractPayload(res);
    // if API returns wrapper with created object inside data/content
    const items = Array.isArray(data) ? data : toArray(data);
    const raw = items.length > 0 ? items[0] : data;
    return normalizeProduct(raw);
  } catch (err) {
    throw err;
  }
};

export const updateProduct = async (
  id: string | number,
  payload: ProductPayload
): Promise<Product> => {
  try {
    const res = await API.put(`/api/admin/products/${id}`, payload);
    const data = extractPayload(res);
    const items = Array.isArray(data) ? data : toArray(data);
    const raw = items.length > 0 ? items[0] : data;
    return normalizeProduct(raw ?? { id, ...payload });
  } catch (err) {
    throw err;
  }
};

export const deleteProduct = async (id: string | number): Promise<void> => {
  try {
    await API.delete(`/api/admin/products/${id}`);
  } catch (err) {
    throw err;
  }
};

export default {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};