import API from "./api";

const BASE = "/api/admin/legal-units";

/* =========================
   📥 GET ALL LEGAL UNITS
========================= */
export const getLegalUnits = async () => {
  console.log("🚀 API CALL → getLegalUnits");

  try {
    const res = await API.get(BASE);

    console.log("✅ RESPONSE → getLegalUnits", res.data);

    return res.data?.data || res.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getLegalUnits");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    return [];
  }
};

/* =========================
   📥 GET LEGAL UNIT BY ID
========================= */
export const getLegalUnitById = async (id: number | string) => {
  console.log("🚀 API CALL → getLegalUnitById");
  console.log("➡️ ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid ID");
    return null;
  }

  try {
    const res = await API.get(`${BASE}/${id}`);

    console.log("✅ RESPONSE → getLegalUnitById", res.data);

    return res.data?.data || res.data?.result || res.data || null;
  } catch (err: any) {
    console.error("❌ ERROR → getLegalUnitById");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

/* =========================
   📥 GET LEGAL UNITS BY COMPANY
========================= */
export const getLegalUnitsByCompany = async (companyId: number) => {
  console.log("🚀 API CALL → getLegalUnitsByCompany");
  console.log("➡️ Company ID:", companyId);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return [];
  }

  try {
    const res = await API.get(
      `/api/admin/legal-units/company/${companyId}`
    );

    console.log("✅ RESPONSE → getLegalUnitsByCompany", res.data);

    return res.data?.data || res.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getLegalUnitsByCompany");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    return [];
  }
};

/* =========================
   📤 CREATE LEGAL UNIT
========================= */
export const createLegalUnit = async (data: any) => {
  console.log("🚀 API CALL → createLegalUnit");
  console.log("➡️ Payload:", data);

  try {
    const res = await API.post(BASE, data);

    console.log("✅ RESPONSE → createLegalUnit", res.data);

    return res.data || res.data?.data || res;
  } catch (err: any) {
    console.error("❌ ERROR → createLegalUnit", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✏️ UPDATE LEGAL UNIT
========================= */
export const updateLegalUnit = async (id: number | string, data: any) => {
  console.log("🚀 API CALL → updateLegalUnit");
  console.log("➡️ ID:", id);
  console.log("➡️ Payload:", data);

  if (!id) {
    console.warn("⚠️ Invalid ID");
    return null;
  }

  try {
    const res = await API.put(
      `${BASE}/${id}`,
      data
    );

    console.log("✅ RESPONSE → updateLegalUnit", res.data);

    return res.data || res.data?.data || res;
  } catch (err: any) {
    console.error("❌ ERROR → updateLegalUnit", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✅ ACTIVATE LEGAL UNIT
========================= */
export const activateLegalUnit = async (id: number | string) => {
  console.log("🚀 API CALL → activateLegalUnit");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `${BASE}/${id}/activate`
    );

    console.log("✅ RESPONSE → activateLegalUnit", res.data);

    return res.data || res.data?.data || res;
  } catch (err: any) {
    console.error("❌ ERROR → activateLegalUnit", err?.response?.data);
    throw err;
  }
};

/* =========================
   ❌ DEACTIVATE LEGAL UNIT
========================= */
export const deactivateLegalUnit = async (id: number | string) => {
  console.log("🚀 API CALL → deactivateLegalUnit");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `${BASE}/${id}/deactivate`
    );

    console.log("✅ RESPONSE → deactivateLegalUnit", res.data);

    return res.data || res.data?.data || res;
  } catch (err: any) {
    console.error("❌ ERROR → deactivateLegalUnit", err?.response?.data);
    throw err;
  }
};

export const deleteLegalUnit = async (id: number | string) => {
  console.log("❌ Delete Legal Unit:", id);
  return API.delete(`${BASE}/${id}`);
};

export default {
  getLegalUnits,
  getLegalUnitById,
  getLegalUnitsByCompany,
  createLegalUnit,
  updateLegalUnit,
  deleteLegalUnit,
  activateLegalUnit,
  deactivateLegalUnit
};