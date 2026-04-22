import API from "@/services/api";

// ---------------------------------------------------------------------------
// WHT Certificate service
// ---------------------------------------------------------------------------

/**
 * Unwrap common API envelope shapes:
 *   { data: { data: [...] } }  →  data.data
 *   { data: [...] }            →  data
 *   [...]                      →  direct array
 */
function unwrapList(res: any): any[] {
  const d = res?.data;
  if (Array.isArray(d?.data)) return d.data;
  if (Array.isArray(d)) return d;
  if (Array.isArray(res)) return res;
  return [];
}

export const getAllCertificates = async (): Promise<any[]> => {
  const res = await API.get("/api/admin/wht-certificates");
  return unwrapList(res);
};

export const getCertificatesByClient = async (
  clientId: number | string
): Promise<any[]> => {
  const res = await API.get(`/api/admin/wht-certificates/client/${clientId}`);
  return unwrapList(res);
};

export const getCertificateById = async (
  id: number | string
): Promise<any | null> => {
  const res = await API.get(`/api/admin/wht-certificates/${id}`);
  const d = res?.data?.data ?? res?.data ?? null;
  return Array.isArray(d) ? (d[0] ?? null) : d ?? null;
};

export const uploadCertificate = async (formData: FormData) => {
  const res = await API.post(
    "/api/admin/wht-certificates/upload",
    formData,
    { headers: { "Content-Type": "multipart/form-data" } }
  );
  return res;
};

export const deleteCertificate = async (id: number | string) => {
  const res = await API.delete(`/api/admin/wht-certificates/${id}`);
  return res;
};