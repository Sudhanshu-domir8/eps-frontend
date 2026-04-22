import API from "@/services/api";

export type Client = {
  id: string | number;
  name: string;
  email?: string | null;
  phone?: string | null;
  raw?: any;
};

export type ClientPayload = {
  name: string;
  email?: string;
  phone?: string;
};

/* Utility to extract payload from various API response shapes */
const extractPayload = (res: any) => {
  if (res === undefined || res === null) return null;
  if (res?.data !== undefined) return res.data;
  return res;
};

/* Convert possible wrappers into an array */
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

/* Normalize raw client object into Client type */
const normalizeClient = (raw: any): Client => {
  const id = raw?.id ?? raw?.clientId ?? raw?.client_id ?? raw?.pk ?? null;
  const name =
    raw?.name ??
    raw?.clientName ??
    raw?.client_name ??
    raw?.fullName ??
    raw?.full_name ??
    raw?.displayName ??
    "";
  const email = raw?.email ?? raw?.contactEmail ?? null;
  const phone = raw?.phone ?? raw?.mobile ?? raw?.contact_phone ?? null;

  return {
    id: id ?? Math.random().toString(36).slice(2, 9),
    name: String(name),
    email: email ?? null,
    phone: phone ?? null,
    raw,
  };
};

/* Fetch list of clients */
export const getClients = async (): Promise<Client[]> => {
  try {
    const res = await API.get("/api/admin/clients");
    const payload = extractPayload(res);
    const arr = toArray(payload);
    if (arr.length === 0 && payload && typeof payload === "object" && !Array.isArray(payload)) {
      return [normalizeClient(payload)];
    }
    return arr.map(normalizeClient);
  } catch (err) {
    throw err;
  }
};

/* Fetch single client by id */
export const getClientById = async (id: string | number): Promise<Client | null> => {
  try {
    const res = await API.get(`/api/admin/clients/${id}`);
    const payload = extractPayload(res);
    if (!payload) return null;
    return normalizeClient(payload);
  } catch (err) {
    throw err;
  }
};

/* Create a new client */
export const createClient = async (payload: ClientPayload): Promise<Client> => {
  try {
    const res = await API.post("/api/admin/clients", payload);
    const data = extractPayload(res);
    const arr = toArray(data);
    const raw = arr.length > 0 ? arr[0] : data;
    return normalizeClient(raw);
  } catch (err) {
    throw err;
  }
};

/* Update existing client */
export const updateClient = async (
  id: string | number,
  payload: Partial<ClientPayload>
): Promise<Client> => {
  try {
    const res = await API.put(`/api/admin/clients/${id}`, payload);
    const data = extractPayload(res);
    const arr = toArray(data);
    const raw = arr.length > 0 ? arr[0] : data;
    return normalizeClient(raw ?? { id, ...payload });
  } catch (err) {
    throw err;
  }
};

/* Delete client */
export const deleteClient = async (id: string | number): Promise<void> => {
  try {
    await API.delete(`/api/admin/clients/${id}`);
  } catch (err) {
    throw err;
  }
};

export default {
  getClients,
  getClientById,
  createClient,
  updateClient,
  deleteClient,
};