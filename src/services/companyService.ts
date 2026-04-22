import API from "./api";

const BASE_URL = "/api/admin/org-companies";

/* =========================
   GET COMPANIES BY ORG
========================= */
export const getCompaniesByOrg = async (organizationId: number) => {
  console.log("🚀 API CALL → getCompaniesByOrg");
  console.log("➡️ Organization ID:", organizationId);

  if (!organizationId) {
    console.warn("⚠️ Invalid organizationId");
    return [];
  }

  try {
    const response = await API.get(`${BASE_URL}/organization/${organizationId}`);

    console.log("✅ RESPONSE → getCompaniesByOrg");
    console.log("➡️ Status:", response.status);
    console.log("➡️ Data:", response.data);

    return response.data?.data || [];
  } catch (error: any) {
    console.error("❌ ERROR → getCompaniesByOrg");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    // Return empty for UI resilience (dropdowns shouldn't crash the page).
    return [];
  }
};

/* Alias for compatibility */
export const getCompaniesByOrganization = getCompaniesByOrg;

/* =========================
   CREATE COMPANY
========================= */
export const createCompany = async (data: any) => {
  console.log("🚀 API CALL → createCompany");
  console.log("➡️ Raw Payload:", data);

  try {
    const payload = { ...data };

    // ❌ remove parent if exists
    delete payload.parentCompanyId;

    console.log("➡️ Final Payload:", payload);

    const response = await API.post(BASE_URL, payload);

    console.log("✅ RESPONSE → createCompany");
    console.log("➡️ Status:", response.status);
    console.log("➡️ Data:", response.data);

    return response.data;
  } catch (error: any) {
    console.error("❌ ERROR → createCompany");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};

/* =========================
   UPDATE COMPANY
========================= */
export const updateCompany = async (companyId: number, data: any) => {
  console.log("🚀 API CALL → updateCompany");
  console.log("➡️ Company ID:", companyId);
  console.log("➡️ Raw Payload:", data);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return null;
  }

  try {
    const payload = { ...data };

    // ❌ remove parent if exists
    delete payload.parentCompanyId;

    console.log("➡️ Final Payload:", payload);

    const response = await API.put(`${BASE_URL}/${companyId}`, payload);

    console.log("✅ RESPONSE → updateCompany");
    console.log("➡️ Status:", response.status);
    console.log("➡️ Data:", response.data);

    return response.data;
  } catch (error: any) {
    console.error("❌ ERROR → updateCompany");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};

/* =========================
   DELETE COMPANY
========================= */
export const deleteCompany = async (companyId: number) => {
  console.log("🚀 API CALL → deleteCompany");
  console.log("➡️ Company ID:", companyId);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return null;
  }

  try {
    const response = await API.delete(`${BASE_URL}/${companyId}`);

    console.log("✅ RESPONSE → deleteCompany");
    console.log("➡️ Status:", response.status);
    console.log("➡️ Data:", response.data);

    return response.data;
  } catch (error: any) {
    console.error("❌ ERROR → deleteCompany");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};

/* =========================
   ACTIVATE COMPANY
========================= */
export const activateCompany = async (companyId: number) => {
  console.log("🚀 API CALL → activateCompany");
  console.log("➡️ Company ID:", companyId);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return null;
  }

  try {
    const response = await API.put(`${BASE_URL}/${companyId}/activate`);

    console.log("✅ RESPONSE → activateCompany");
    console.log("➡️ Status:", response.status);
    console.log("➡️ Data:", response.data);

    return response.data;
  } catch (error: any) {
    console.error("❌ ERROR → activateCompany");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};

/* =========================
   DEACTIVATE COMPANY
========================= */
export const deactivateCompany = async (companyId: number) => {
  console.log("🚀 API CALL → deactivateCompany");
  console.log("➡️ Company ID:", companyId);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return null;
  }

  try {
    const response = await API.put(`${BASE_URL}/${companyId}/deactivate`);

    console.log("✅ RESPONSE → deactivateCompany");
    console.log("➡️ Status:", response.status);
    console.log("➡️ Data:", response.data);

    return response.data;
  } catch (error: any) {
    console.error("❌ ERROR → deactivateCompany");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};

/* =========================
   TOGGLE COMPANY STATUS
   (calls activate/deactivate based on currentStatus)
========================= */
export const toggleCompanyStatus = async (companyId: number, currentStatus?: string) => {
  console.log("🚀 API CALL → toggleCompanyStatus");
  console.log("➡️ Company ID:", companyId, "Current Status:", currentStatus);

  if (!companyId) {
    console.warn("⚠️ Invalid companyId");
    return null;
  }

  try {
    if (String(currentStatus || "").toUpperCase() === "ACTIVE") {
      return await deactivateCompany(companyId);
    } else {
      return await activateCompany(companyId);
    }
  } catch (error: any) {
    console.error("❌ ERROR → toggleCompanyStatus");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};

/* =========================
   GET ALL COMPANIES
========================= */
export const getCompanies = async () => {
  console.log("🚀 API CALL → getCompanies");

  try {
    const response = await API.get("/api/admin/org-companies/all");

    const data =
      response.data?.data ||
      response.data?.result ||
      response.data ||
      [];

    console.log("✅ RESPONSE → getCompanies", data);

    return Array.isArray(data) ? data : [];
  } catch (error: any) {
    console.error("❌ ERROR → getCompanies", error);
    return [];
  }
};