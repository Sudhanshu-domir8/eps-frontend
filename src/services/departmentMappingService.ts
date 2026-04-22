import API from "./api";

/* =========================
   CREATE DEPARTMENT MAPPING
========================= */
export const createDepartmentMapping = async (data: any) => {
  console.log("🚀 API CALL → createDepartmentMapping");
  console.log("➡️ Payload:", data);

  try {
    const res = await API.post("/api/admin/department-mapping", data);

    console.log("✅ RESPONSE → createDepartmentMapping");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → createDepartmentMapping");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

/* =========================
   GET MAPPING BY DEPARTMENT
========================= */
export const getDepartmentMappingByDept = async (id: number) => {
  console.log("🚀 API CALL → getDepartmentMappingByDept");
  console.log("➡️ Department ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid department ID");
    return [];
  }

  try {
    const res = await API.get(
      `/api/admin/department-mapping/department/${id}`
    );

    console.log("✅ RESPONSE → getDepartmentMappingByDept");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getDepartmentMappingByDept");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

/* =========================
   GET MAPPING BY COMPANY
========================= */
export const getDepartmentMappingByCompany = async (id: number) => {
  console.log("🚀 API CALL → getDepartmentMappingByCompany");
  console.log("➡️ Company ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid company ID");
    return [];
  }

  try {
    const res = await API.get(
      `/api/admin/department-mapping/company/${id}`
    );

    console.log("✅ RESPONSE → getDepartmentMappingByCompany");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getDepartmentMappingByCompany");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};

/* =========================
   DELETE DEPARTMENT MAPPING
========================= */
export const deleteDepartmentMapping = async (id: number) => {
  console.log("🚀 API CALL → deleteDepartmentMapping");
  console.log("➡️ Mapping ID:", id);

  if (!id) {
    console.warn("⚠️ Invalid mapping ID");
    return null;
  }

  try {
    const res = await API.delete(`/api/admin/department-mapping/${id}`);

    console.log("✅ RESPONSE → deleteDepartmentMapping");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → deleteDepartmentMapping");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    throw err;
  }
};