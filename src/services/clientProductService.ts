import API from "./api";

export type ClientProduct = {
  id: number;
  clientId: number;
  clientName?: string;
  clientCompanyName?: string;
  productId: number;
  productName?: string;
  productDescription?: string;
  basePrice?: number;
  assignedPrice?: number;
  quantity?: number;
  status?: string;
  createdAt?: string;
  [k: string]: any;
};

export type ClientProductInput = {
  clientId: number;
  productId: number;
  assignedPrice?: number;
  quantity?: number;
  status?: string;
};

const BASE = "/api/admin/client-products";

const extractArray = (res: any): any[] => {
  if (!res) return [];
  const data = res?.data ?? res;
  return data?.data ?? data?.content ?? data ?? [];
};

const extractData = (res: any) => {
  if (!res) return null;
  const d = res?.data ?? res;
  return d?.data ?? d?.content ?? d ?? null;
};

const normalize = (raw: any): ClientProduct => {
  const id = Number(raw?.id ?? raw?.clientProductId ?? raw?.client_product_id ?? 0);
  const clientId = Number(raw?.clientId ?? raw?.client_id ?? raw?.client?.id ?? raw?.client?.clientId ?? 0);
  const clientName = raw?.clientName ?? raw?.client_name ?? raw?.client?.name ?? raw?.client?.clientName ?? "";
  const clientCompanyName =
    raw?.clientCompanyName ?? raw?.client_company_name ?? raw?.client?.company ?? raw?.client?.companyName ?? "";
  const productId = Number(raw?.productId ?? raw?.product_id ?? raw?.product?.id ?? raw?.product?.productId ?? 0);
  const productName = raw?.productName ?? raw?.product_name ?? raw?.product?.name ?? raw?.product?.productName ?? "";
  const productDescription = raw?.productDescription ?? raw?.product_description ?? raw?.product?.description ?? "";

  const basePrice = raw?.basePrice ?? raw?.base_price ?? raw?.product?.basePrice ?? raw?.product?.base_price;
  const assignedPrice = raw?.assignedPrice ?? raw?.assigned_price ?? raw?.price ?? null;
  const quantity = raw?.quantity ?? raw?.qty ?? null;
  const status = raw?.status ?? raw?.state ?? "INACTIVE";
  const createdAt = raw?.createdAt ?? raw?.created_at ?? raw?.createdDate ?? raw?.created;

  return {
    ...raw,
    id,
    clientId,
    clientName,
    clientCompanyName,
    productId,
    productName,
    productDescription,
    basePrice: basePrice != null ? Number(basePrice) : undefined,
    assignedPrice: assignedPrice != null ? Number(assignedPrice) : undefined,
    quantity: quantity != null ? Number(quantity) : undefined,
    status,
    createdAt
  };
};

export const getClientProducts = async (): Promise<ClientProduct[]> => {
  const res = await API.get(BASE);
  const list = extractArray(res);
  return (Array.isArray(list) ? list : []).map(normalize);
};

export const getClientProductById = async (id: number | string): Promise<ClientProduct | null> => {
  const res = await API.get(`${BASE}/${id}`);
  const data = extractData(res);
  const item = Array.isArray(data) ? data[0] : data;
  return item ? normalize(item) : null;
};

export const createClientProduct = async (payload: ClientProductInput): Promise<ClientProduct | null> => {
  const res = await API.post(BASE, payload);
  const data = extractData(res);
  const item = Array.isArray(data) ? data[0] : data;
  return item ? normalize(item) : null;
};

export const updateClientProduct = async (id: number | string, payload: ClientProductInput): Promise<ClientProduct | null> => {
  const res = await API.put(`${BASE}/${id}`, payload);
  const data = extractData(res);
  const item = Array.isArray(data) ? data[0] : data;
  return item ? normalize(item) : null;
};

export const deleteClientProduct = async (id: number | string): Promise<void> => {
  await API.delete(`${BASE}/${id}`);
};

export const activateClientProduct = async (id: number | string): Promise<any> => {
  const res = await API.put(`${BASE}/${id}/activate`);
  return res?.data ?? res;
};

export const deactivateClientProduct = async (id: number | string): Promise<any> => {
  const res = await API.put(`${BASE}/${id}/deactivate`);
  return res?.data ?? res;
};

export const getByClientId = async (clientId: number | string): Promise<ClientProduct[]> => {
  const res = await API.get(`${BASE}/client/${clientId}`);
  const list = extractArray(res);
  return (Array.isArray(list) ? list : []).map(normalize);
};

export const getByProductId = async (productId: number | string): Promise<ClientProduct[]> => {
  const res = await API.get(`${BASE}/product/${productId}`);
  const list = extractArray(res);
  return (Array.isArray(list) ? list : []).map(normalize);
};

export default {
  getClientProducts,
  getClientProductById,
  createClientProduct,
  updateClientProduct,
  deleteClientProduct,
  activateClientProduct,
  deactivateClientProduct,
  getByClientId,
  getByProductId
};