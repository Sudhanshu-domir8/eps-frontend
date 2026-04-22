import API from "@/services/api";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type Invoice = {
  id: string | number;
  invoiceNumber: string;
  clientId?: string | number | null;
  clientName?: string | null;
  date?: string | null;
  amount: number;
  status?: string | null;
  notes?: string | null;
  attachments?: any[];
};

export type InvoicePayload = {
  invoiceNumber: string;
  clientId?: string | number | null;
  date?: string | null;
  amount: number;
  status?: string;
  notes?: string;
};

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/** Unwrap axios response → raw payload */
function extractPayload(res: any): any {
  if (res == null) return null;
  return res?.data !== undefined ? res.data : res;
}

/** Coerce any shape into a flat array */
function toArray(payload: any): any[] {
  if (!payload && payload !== 0) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.content)) return payload.content;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.result)) return payload.result;
  return [];
}

/** Map any backend shape → Invoice */
function normalizeInvoice(raw: any): Invoice {
  return {
    id:
      raw?.id ??
      raw?.invoiceId ??
      raw?.invoice_id ??
      Math.random().toString(36).slice(2, 9),

    invoiceNumber: String(
      raw?.invoiceNumber ??
        raw?.invoice_number ??
        raw?.invoiceNo ??
        raw?.invoice_no ??
        raw?.number ??
        ""
    ),

    clientId:
      raw?.clientId ?? raw?.client_id ?? raw?.customerId ?? null,

    clientName:
      raw?.clientName ??
      raw?.client_name ??
      raw?.client?.name ??
      raw?.customerName ??
      raw?.customer_name ??
      null,

    date:
      raw?.date ??
      raw?.invoiceDate ??
      raw?.invoice_date ??
      raw?.createdAt ??
      raw?.created_at ??
      null,

    amount:
      Number(
        raw?.amount ??
          raw?.totalAmount ??
          raw?.total_amount ??
          raw?.total ??
          raw?.baseAmount ??
          raw?.value ??
          0
      ) || 0,

    status: (
      raw?.status ?? raw?.state ?? "PENDING"
    )
      ?.toString()
      ?.toUpperCase() ?? "PENDING",

    notes: raw?.notes ?? raw?.description ?? raw?.details ?? null,

    attachments: raw?.attachments ?? raw?.files ?? raw?.docs ?? [],
  };
}

// ---------------------------------------------------------------------------
// Service functions
// ---------------------------------------------------------------------------

export const getInvoices = async (): Promise<Invoice[]> => {
  const res = await API.get("/api/admin/invoices");
  const payload = extractPayload(res);
  const items = toArray(payload);
  // Single-object response (edge case)
  if (
    items.length === 0 &&
    payload &&
    typeof payload === "object" &&
    !Array.isArray(payload)
  ) {
    return [normalizeInvoice(payload)];
  }
  return items.map(normalizeInvoice);
};

export const getInvoiceById = async (
  id: string | number
): Promise<Invoice | null> => {
  const res = await API.get(`/api/admin/invoices/${id}`);
  const payload = extractPayload(res);
  return payload ? normalizeInvoice(payload) : null;
};

export const createInvoice = async (
  payload: InvoicePayload
): Promise<Invoice> => {
  const res = await API.post("/api/admin/invoices", payload);
  const data = extractPayload(res);
  const arr = toArray(data);
  return normalizeInvoice(arr.length > 0 ? arr[0] : data);
};

export const updateInvoice = async (
  id: string | number,
  payload: Partial<InvoicePayload>
): Promise<Invoice> => {
  const res = await API.put(`/api/admin/invoices/${id}`, payload);
  const data = extractPayload(res);
  const arr = toArray(data);
  return normalizeInvoice(arr.length > 0 ? arr[0] : (data ?? { id, ...payload }));
};

export const updateInvoiceStatus = async (
  id: string | number,
  payload: { status: string }
): Promise<Invoice> => {
  const res = await API.put(`/api/admin/invoices/${id}/status`, payload);
  const data = extractPayload(res);
  const arr = toArray(data);
  return normalizeInvoice(
    arr.length > 0 ? arr[0] : (data ?? { id, status: payload.status })
  );
};

export const deleteInvoice = async (id: string | number): Promise<void> => {
  await API.delete(`/api/admin/invoices/${id}`);
};

export const uploadInvoiceFile = async (
  formData: FormData
): Promise<any> => {
  const res = await API.post("/api/admin/invoices/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return extractPayload(res);
};

export default {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  updateInvoiceStatus,
  deleteInvoice,
  uploadInvoiceFile,
};