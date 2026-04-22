import API from "./api";

/* =========================
   📥 GET COMPANIES BY ORGANIZATION
========================= */
export const getCompaniesByOrganization = async (organizationId: number) => {
  console.log("🚀 API CALL → getCompaniesByOrganization");
  console.log("➡️ Organization ID:", organizationId);

  if (!organizationId) {
    console.warn("⚠️ Invalid organizationId");
    return [];
  }

  try {
    const response = await API.get(
      `/api/admin/org-companies/organization/${organizationId}`
    );

    console.log("✅ RESPONSE → getCompaniesByOrganization");
    console.log("➡️ Status:", response.status);
    console.log("➡️ Data:", response.data);

    return response.data?.data || [];
  } catch (error: any) {
    console.error("❌ ERROR → getCompaniesByOrganization");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Error Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    return [];
  }
};