import API from "./api";

/* =========================
   📥 GET ALL POSITIONS
========================= */
export const getPositions = async () => {
  console.log("🚀 API CALL → getPositions");

  try {
    const res = await API.get("/api/admin/positions");

    console.log("✅ RESPONSE → getPositions", res.data);

    return res.data?.data || res.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getPositions");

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
   📥 GET POSITION BY ID
========================= */
export const getPositionById = async (id: number) => {
  console.log("🚀 API CALL → getPositionById");
  console.log("➡️ ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid position ID");
    return null;
  }

  try {
    const res = await API.get(`/api/admin/positions/${id}`);

    console.log("✅ RESPONSE → getPositionById", res.data);

    return res.data?.data || res.data;
  } catch (err: any) {
    console.error("❌ ERROR → getPositionById");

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
   📤 CREATE POSITION
========================= */
export const createPosition = async (data: any) => {
  console.log("🚀 API CALL → createPosition");
  console.log("➡️ Payload:", data);

  try {
    const res = await API.post("/api/admin/positions", data);

    console.log("✅ RESPONSE → createPosition", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → createPosition", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✏️ UPDATE POSITION
========================= */
export const updatePosition = async (id: number, data: any) => {
  console.log("🚀 API CALL → updatePosition");
  console.log("➡️ ID:", id);
  console.log("➡️ Payload:", data);

  if (!id) {
    console.warn("⚠️ Invalid position ID");
    return null;
  }

  try {
    const res = await API.put(`/api/admin/positions/${id}`, data);

    console.log("✅ RESPONSE → updatePosition", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → updatePosition", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✅ ACTIVATE POSITION
========================= */
export const activatePosition = async (id: number) => {
  console.log("🚀 API CALL → activatePosition");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `/api/admin/positions/${id}/activate`
    );

    console.log("✅ RESPONSE → activatePosition", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → activatePosition", err?.response?.data);
    throw err;
  }
};

/* =========================
   ❌ DEACTIVATE POSITION
========================= */
export const deactivatePosition = async (id: number) => {
  console.log("🚀 API CALL → deactivatePosition");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.put(
      `/api/admin/positions/${id}/deactivate`
    );

    console.log("✅ RESPONSE → deactivatePosition", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → deactivatePosition", err?.response?.data);
    throw err;
  }
};


/* =========================
   📥 GET POSITIONS BY DEPARTMENT
========================= */
export const getPositionsByDepartment = async (
  departmentId: number
) => {
  console.log("🚀 API CALL → getPositionsByDepartment");
  console.log("➡️ Department ID:", departmentId);

  if (!departmentId) {
    console.warn("⚠️ Invalid department ID");
    return [];
  }

  try {
    const res = await API.get(
      `/api/admin/positions/department/${departmentId}`
    );

    console.log(
      "✅ RESPONSE → getPositionsByDepartment",
      res.data
    );

    return res.data?.data || res.data || [];
  } catch (err: any) {
    console.error(
      "❌ ERROR → getPositionsByDepartment"
    );

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    return [];
  }
};