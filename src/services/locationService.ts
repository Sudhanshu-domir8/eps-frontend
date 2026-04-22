import API from "./api";

/* =========================
   📥 GET LOCATIONS BY COMPANY
========================= */
export const getLocationsByCompany = async (companyId: number) => {
  console.log("🚀 API CALL → getLocationsByCompany");
  console.log("➡️ Company ID:", companyId);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return [];
  }

  try {
    const res = await API.get(
      `/api/admin/locations/company/${companyId}`
    );

    console.log("✅ RESPONSE → getLocationsByCompany", res.data);

    return res.data?.data || res.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getLocationsByCompany");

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
   📤 CREATE LOCATION
========================= */
export const createLocation = async (data: any) => {
  console.log("🚀 API CALL → createLocation");
  console.log("➡️ Payload:", data);

  try {
    const res = await API.post("/api/admin/locations", data);

    console.log("✅ RESPONSE → createLocation", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → createLocation", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✏️ UPDATE LOCATION
========================= */
export const updateLocation = async (id: number, data: any) => {
  console.log("🚀 API CALL → updateLocation");
  console.log("➡️ ID:", id);
  console.log("➡️ Payload:", data);

  if (!id) {
    console.warn("⚠️ Invalid location ID");
    return null;
  }

  try {
    const res = await API.put(`/api/admin/locations/${id}`, data);

    console.log("✅ RESPONSE → updateLocation", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → updateLocation", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✅ ACTIVATE LOCATION
========================= */
export const activateLocation = async (id: number) => {
  console.log("🚀 API CALL → activateLocation");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `/api/admin/locations/${id}/activate`
    );

    console.log("✅ RESPONSE → activateLocation", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → activateLocation", err?.response?.data);
    throw err;
  }
};

/* =========================
   ❌ DEACTIVATE LOCATION
========================= */
export const deactivateLocation = async (id: number) => {
  console.log("🚀 API CALL → deactivateLocation");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `/api/admin/locations/${id}/deactivate`
    );

    console.log("✅ RESPONSE → deactivateLocation", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → deactivateLocation", err?.response?.data);
    throw err;
  }
};

export const deleteLocation = (id: number) => {
  console.log("❌ Delete Location:", id);
  return API.delete(`/api/admin/locations/${id}`);
};