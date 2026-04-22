import API from "./api";

const BASE_URL = "/api/admin/employees";

/* =========================
   📥 GET ALL EMPLOYEES
========================= */
export const getAllEmployees = async () => {
  console.log("🚀 API CALL → getAllEmployees");

  try {
    const res = await API.get(`${BASE_URL}/all`);

    console.log("✅ RESPONSE → getAllEmployees", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getAllEmployees", err?.response?.data);
    return [];
  }
};

/* =========================
   🔍 FILTER EMPLOYEES
========================= */
export const getEmployeesFiltered = async (
  companyId: number,
  departmentId?: number,
  positionId?: number
) => {
  console.log("🚀 API CALL → getEmployeesFiltered");

  let url = `${BASE_URL}/filter?companyId=${companyId}`;

  if (departmentId) url += `&departmentId=${departmentId}`;
  if (positionId) url += `&positionId=${positionId}`;

  console.log("➡️ URL:", url);

  try {
    const res = await API.get(url);

    console.log("✅ RESPONSE → getEmployeesFiltered", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getEmployeesFiltered", err?.response?.data);
    return [];
  }
};

/* =========================
   📤 CREATE EMPLOYEE
========================= */
export const createEmployee = async (payload: any) => {
  console.log("🚀 API CALL → createEmployee", payload);

  try {
    const res = await API.post(BASE_URL, payload);

    console.log("✅ RESPONSE → createEmployee", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → createEmployee", err?.response?.data);
    throw err;
  }
};

/* =========================
   ✏️ UPDATE EMPLOYEE
========================= */
export const updateEmployee = async (id: number, payload: any) => {
  console.log("🚀 API CALL → updateEmployee", id, payload);

  if (!id) return null;

  try {
    const res = await API.put(`${BASE_URL}/${id}`, payload);

    console.log("✅ RESPONSE → updateEmployee", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → updateEmployee", err?.response?.data);
    throw err;
  }
};

/* =========================
   ❌ DELETE EMPLOYEE
========================= */
export const deleteEmployee = async (id: number) => {
  console.log("🚀 API CALL → deleteEmployee", id);

  if (!id) return null;

  try {
    const res = await API.delete(`${BASE_URL}/${id}`);

    console.log("✅ RESPONSE → deleteEmployee", res.data);

    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → deleteEmployee", err?.response?.data);
    throw err;
  }
};

/* =========================
   🔄 STATUS APIs
========================= */
export const activateEmployee = async (id: number) => {
  console.log("🚀 API CALL → activateEmployee", id);

  try {
    const res = await API.put(`${BASE_URL}/${id}/activate`);
    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → activateEmployee", err?.response?.data);
    throw err;
  }
};

export const deactivateEmployee = async (id: number) => {
  console.log("🚀 API CALL → deactivateEmployee", id);

  try {
    const res = await API.put(`${BASE_URL}/${id}/deactivate`);
    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → deactivateEmployee", err?.response?.data);
    throw err;
  }
};

export const exitEmployee = async (id: number) => {
  console.log("🚀 API CALL → exitEmployee", id);

  try {
    const res = await API.put(`${BASE_URL}/${id}/exit`);
    return res.data;
  } catch (err: any) {
    console.error("❌ ERROR → exitEmployee", err?.response?.data);
    throw err;
  }
};

/* =========================
   📄 PAGINATION
========================= */
export const getEmployeesPage = async (page = 0, size = 10) => {
  console.log("🚀 API CALL → getEmployeesPage", { page, size });

  try {
    const res = await API.get(
      `${BASE_URL}/page?page=${page}&size=${size}`
    );

    console.log("✅ RESPONSE → getEmployeesPage", res.data);

    return res.data?.data || {};
  } catch (err: any) {
    console.error("❌ ERROR → getEmployeesPage", err?.response?.data);
    return {};
  }
};

/* =========================
   🏢 GET BY COMPANY
========================= */
export const getEmployeesByCompany = async (companyId: number) => {
  console.log("🚀 API CALL → getEmployeesByCompany", companyId);

  if (!companyId) return [];

  try {
    const res = await API.get(`${BASE_URL}/company/${companyId}`);

    console.log("✅ RESPONSE → getEmployeesByCompany", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getEmployeesByCompany", err?.response?.data);
    return [];
  }
};

/* =========================
   🟢 ACTIVE EMPLOYEES
========================= */
export const getActiveEmployeesByCompany = async (companyId: number) => {
  console.log("🚀 API CALL → getActiveEmployeesByCompany", companyId);

  if (!companyId) return [];

  try {
    const res = await API.get(
      `${BASE_URL}/company/${companyId}/active`
    );

    console.log("✅ RESPONSE → getActiveEmployeesByCompany", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getActiveEmployeesByCompany", err?.response?.data);
    return [];
  }
};

/* =========================
   👨‍💼 GET BY MANAGER
========================= */
export const getEmployeesByManager = async (managerId: number) => {
  console.log("🚀 API CALL → getEmployeesByManager", managerId);

  if (!managerId) return [];

  try {
    const res = await API.get(`${BASE_URL}/manager/${managerId}`);

    console.log("✅ RESPONSE → getEmployeesByManager", res.data);

    return res.data?.data || [];
  } catch (err: any) {
    console.error("❌ ERROR → getEmployeesByManager", err?.response?.data);
    return [];
  }
};