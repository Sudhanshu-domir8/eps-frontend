import API from "./api";

/* =========================
   📥 GET ALL ORGANIZATIONS
========================= */
export const getOrganizations = async () => {
  console.log("🚀 API CALL → getOrganizations");

  try {
    const res = await API.get("/api/admin/organizations");

    console.log("✅ RESPONSE → getOrganizations", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getOrganizations");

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
   📥 GET ORGANIZATION BY ID
========================= */
export const getOrganizationById = async (id: number) => {
  console.log("🚀 API CALL → getOrganizationById");
  console.log("➡️ ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid organization ID");
    return null;
  }

  try {
    const res = await API.get(`/api/admin/organizations/${id}`);

    console.log("✅ RESPONSE → getOrganizationById", res.data);

    return res.data?.data || res.data;
  } catch (err: any) {
    console.error("❌ ERROR → getOrganizationById");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    return null;
  }
};

/* =========================
   📤 CREATE ORGANIZATION
========================= */
export const createOrganization = async (data: any) => {
  console.log("🚀 API CALL → createOrganization");
  console.log("➡️ Raw Payload:", data);

  try {
    const payload = { ...data };

    // ❌ remove parentOrganizationId if exists
    delete payload.parentOrganizationId;

    console.log("➡️ Final Payload:", payload);

    const res = await API.post("/api/admin/organizations", payload);

    console.log("✅ RESPONSE → createOrganization", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → createOrganization", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✏️ UPDATE ORGANIZATION
========================= */
export const updateOrganization = async (id: number, data: any) => {
  console.log("🚀 API CALL → updateOrganization");
  console.log("➡️ ID:", id);
  console.log("➡️ Raw Payload:", data);

  if (!id) {
    console.warn("⚠️ Invalid organization ID");
    return null;
  }

  try {
    const payload = { ...data };

    // ❌ remove parentOrganizationId if exists
    delete payload.parentOrganizationId;

    console.log("➡️ Final Payload:", payload);

    const res = await API.put(
      `/api/admin/organizations/${id}`,
      payload
    );

    console.log("✅ RESPONSE → updateOrganization", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → updateOrganization", err?.response?.data);
    throw err;
  }
};

/* =========================
   ❌ DELETE ORGANIZATION
========================= */
export const deleteOrganization = async (id: number) => {
  console.log("🚀 API CALL → deleteOrganization");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.delete(
      `/api/admin/organizations/${id}`
    );

    console.log("✅ RESPONSE → deleteOrganization", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → deleteOrganization", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✅ ACTIVATE ORGANIZATION
========================= */
export const activateOrganization = async (id: number) => {
  console.log("🚀 API CALL → activateOrganization");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `/api/admin/organizations/${id}/activate`
    );

    console.log("✅ RESPONSE → activateOrganization", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → activateOrganization", err?.response?.data);
    throw err;
  }
};

/* =========================
   ❌ DEACTIVATE ORGANIZATION
========================= */
export const deactivateOrganization = async (id: number) => {
  console.log("🚀 API CALL → deactivateOrganization");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `/api/admin/organizations/${id}/deactivate`
    );

    console.log("✅ RESPONSE → deactivateOrganization", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → deactivateOrganization", err?.response?.data);
    throw err;
  }
};