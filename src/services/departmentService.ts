import API from "./api";

const BASE_URL = "/api/admin/departments";
const MAPPING_BASE_URL = "/api/admin/department-mapping";

/* =========================
   ✅ GET ALL DEPARTMENTS
========================= */
export const getAllDepartments = async () => {
  console.log("🚀 API CALL → getAllDepartments");

  try {
    const res = await API.get(BASE_URL);

    console.log("✅ RESPONSE → getAllDepartments", res.data);

    return res.data?.data || res.data || [];
  } catch (error: any) {
    console.error("❌ ERROR → getAllDepartments");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    return [];
  }
};

/* =========================
   ✅ GET DEPARTMENTS BY COMPANY
========================= */
export const getDepartmentsByCompany = async (companyId: number) => {
  console.log("🚀 API CALL → getDepartmentsByCompany");
  console.log("➡️ Company ID:", companyId);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return [];
  }

  try {
    const res = await API.get(
      `${MAPPING_BASE_URL}/company/${companyId}`
    );

    const mappings = res.data?.data || [];

    console.log("➡️ MAPPINGS:", mappings);

    if (!mappings.length) return [];

    // 🔥 Fetch full department details
    const deptPromises = mappings.map((m: any) => {
      console.log("➡️ Fetching Dept ID:", m.departmentId);
      return API.get(`${BASE_URL}/${m.departmentId}`);
    });

    const deptResponses = await Promise.all(deptPromises);

    const finalData = deptResponses.map(
      (d) => d.data?.data || d.data
    );

    console.log("✅ FINAL DEPARTMENTS:", finalData);

    return finalData;

  } catch (error: any) {
    console.error("❌ ERROR → getDepartmentsByCompany");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    return [];
  }
};

/* =========================
   🔥 GET DEPARTMENTS BY ORG
========================= */
export const getDepartmentsByOrg = async (orgId: number) => {
  console.log("🚀 API CALL → getDepartmentsByOrg");
  console.log("➡️ Org ID:", orgId);

  if (!orgId) {
    console.warn("⚠️ Invalid orgId");
    return [];
  }

  try {
    const { getCompaniesByOrg } = await import("./companyService");

    const companiesRes = await getCompaniesByOrg(orgId);
    const companies = companiesRes?.data || companiesRes || [];

    console.log("➡️ COMPANIES:", companies);

    if (!companies.length) return [];

    const deptRes = await Promise.all(
      companies.map((c: any) => {
        console.log("➡️ Fetching for Company:", c.companyId);
        return getDepartmentsByCompany(c.companyId);
      })
    );

    const finalData = deptRes.flat();

    console.log("✅ FINAL ORG DEPARTMENTS:", finalData);

    return finalData;

  } catch (error: any) {
    console.error("❌ ERROR → getDepartmentsByOrg");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    return [];
  }
};

/* =========================
   ✅ CREATE DEPARTMENT
========================= */
export const createDepartment = async (data: any) => {
  console.log("🚀 API CALL → createDepartment", data);

  try {
    const res = await API.post(BASE_URL, data);

    console.log("✅ RESPONSE → createDepartment", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → createDepartment", error?.response?.data);
    throw error;
  }
};

/* =========================
   ✅ UPDATE DEPARTMENT
========================= */
export const updateDepartment = async (id: number, data: any) => {
  console.log("🚀 API CALL → updateDepartment", id, data);

  if (!id) return null;

  try {
    const res = await API.put(`${BASE_URL}/${id}`, data);

    console.log("✅ RESPONSE → updateDepartment", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → updateDepartment", error?.response?.data);
    throw error;
  }
};

/* =========================
   ✅ DELETE DEPARTMENT
========================= */
export const deleteDepartment = async (id: number) => {
  console.log("🚀 API CALL → deleteDepartment", id);

  if (!id) return null;

  try {
    const res = await API.delete(`${BASE_URL}/${id}`);

    console.log("✅ RESPONSE → deleteDepartment", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → deleteDepartment", error?.response?.data);
    throw error;
  }
};

/* =========================
   ✅ ACTIVATE
========================= */
export const activateDepartment = async (id: number) => {
  console.log("🚀 API CALL → activateDepartment", id);

  if (!id) return null;

  try {
    const res = await API.put(`${BASE_URL}/${id}/activate`);

    console.log("✅ RESPONSE → activateDepartment", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → activateDepartment", error?.response?.data);
    throw error;
  }
};

/* =========================
   ✅ DEACTIVATE
========================= */
export const deactivateDepartment = async (id: number) => {
  console.log("🚀 API CALL → deactivateDepartment", id);

  if (!id) return null;

  try {
    const res = await API.put(`${BASE_URL}/${id}/deactivate`);

    console.log("✅ RESPONSE → deactivateDepartment", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → deactivateDepartment", error?.response?.data);
    throw error;
  }
};

/* =========================
   🔥 ASSIGN DEPARTMENT TO COMPANY
========================= */
export const assignDepartmentToCompany = async (data: {
  departmentId: number;
  companyId: number;
}) => {
  console.log("🚀 API CALL → assignDepartmentToCompany", data);

  try {
    const res = await API.post(MAPPING_BASE_URL, data);

    console.log("✅ RESPONSE → assignDepartmentToCompany", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → assignDepartmentToCompany", error?.response?.data);
    throw error;
  }
};

/* =========================
   🔥 GET COMPANIES BY DEPARTMENT
========================= */
export const getCompanyByDepartment = async (departmentId: number) => {
  console.log("🚀 API CALL → getCompanyByDepartment", departmentId);

  if (!departmentId) return [];

  try {
    const res = await API.get(
      `${MAPPING_BASE_URL}/department/${departmentId}`
    );

    console.log("✅ RESPONSE → getCompanyByDepartment", res.data);

    return res.data?.data || res.data || [];
  } catch (error: any) {
    console.error("❌ ERROR → getCompanyByDepartment", error?.response?.data);
    return [];
  }
};

/* =========================
   🔥 DELETE MAPPING
========================= */
export const deleteDepartmentMapping = async (id: number) => {
  console.log("🚀 API CALL → deleteDepartmentMapping", id);

  if (!id) return null;

  try {
    const res = await API.delete(`${MAPPING_BASE_URL}/${id}`);

    console.log("✅ RESPONSE → deleteDepartmentMapping", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → deleteDepartmentMapping", error?.response?.data);
    throw error;
  }
};