import API from "@/services/api";

/* =========================
   📥 GET EMPLOYEE DOCUMENTS
========================= */
export const getEmployeeDocuments = async (
  employeeId: number | string
): Promise<any[]> => {
  try {
    const res = await API.get(
      `/api/employee/documents/employee/${employeeId}`
    );

    console.log("API RESPONSE: getEmployeeDocuments", res.data);

    // ✅ handle array + wrapped response
    return Array.isArray(res.data)
      ? res.data
      : res.data?.data ?? [];

  } catch (err) {
    console.error("getEmployeeDocuments error:", err);
    return [];
  }
};

/* =========================
   📥 GET DOCUMENTS BY TYPE
========================= */
export const getEmployeeDocumentsByType = async (
  employeeId: number | string,
  type: string
): Promise<any[]> => {
  try {
    const res = await API.get(
      `/api/employee/documents/employee/${employeeId}/type/${type}`
    );

    console.log("API RESPONSE: getEmployeeDocumentsByType", res.data);

    return Array.isArray(res.data)
      ? res.data
      : res.data?.data ?? [];

  } catch (err) {
    console.error("getEmployeeDocumentsByType error:", err);
    return [];
  }
};

/* =========================
   📤 UPLOAD DOCUMENT
========================= */
export const uploadEmployeeDocument = async (
  formData: FormData
): Promise<any> => {
  try {
    const res = await API.post(
      "/api/employee/documents/upload",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    console.log("API RESPONSE: uploadEmployeeDocument", res.data);

    return res.data;

  } catch (err) {
    console.error("uploadEmployeeDocument error:", err);
    throw err;
  }
};

/* =========================
   ❌ DEACTIVATE DOCUMENT
========================= */
export const deactivateEmployeeDocument = async (
  id: number | string
): Promise<any> => {
  try {
    const res = await API.put(
      `/api/employee/documents/${id}/deactivate`
    );

    console.log("API RESPONSE: deactivateEmployeeDocument", res.data);

    return res.data;

  } catch (err) {
    console.error("deactivateEmployeeDocument error:", err);
    throw err;
  }
};