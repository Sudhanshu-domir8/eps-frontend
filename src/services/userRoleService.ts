import API from "./api";

const BASE_URL = "/api/admin/users";

/* =========================
   🔗 ASSIGN ROLE TO USER
========================= */
export const assignRoleToUser = async (
  userId: number,
  roleId: number
) => {
  console.log("🚀 API CALL → assignRoleToUser");
  console.log("➡️ User ID:", userId);
  console.log("➡️ Role ID:", roleId);

  if (!userId || !roleId) {
    console.warn("⚠️ Invalid userId or roleId");
    return null;
  }

  try {
    const res = await API.post(
      `${BASE_URL}/${userId}/roles/${roleId}`
    );

    console.log("✅ RESPONSE → assignRoleToUser", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → assignRoleToUser");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};

/* =========================
   📥 GET USER ROLES
========================= */
export const getUserRoles = async (userId: number) => {
  console.log("🚀 API CALL → getUserRoles");
  console.log("➡️ User ID:", userId);

  if (!userId) {
    console.warn("⚠️ Invalid userId");
    return [];
  }

  try {
    const res = await API.get(
      `${BASE_URL}/${userId}/roles`
    );

    console.log("✅ RESPONSE → getUserRoles", res.data);

    return res.data?.data || [];
  } catch (error: any) {
    console.error("❌ ERROR → getUserRoles");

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
   ❌ REMOVE ROLE FROM USER
========================= */
export const removeUserRole = async (
  userId: number,
  roleId: number
) => {
  console.log("🚀 API CALL → removeUserRole");
  console.log("➡️ User ID:", userId);
  console.log("➡️ Role ID:", roleId);

  if (!userId || !roleId) {
    console.warn("⚠️ Invalid userId or roleId");
    return null;
  }

  try {
    const res = await API.delete(
      `${BASE_URL}/${userId}/roles/${roleId}`
    );

    console.log("✅ RESPONSE → removeUserRole", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → removeUserRole");

    if (error?.response) {
      console.error("➡️ Status:", error.response.status);
      console.error("➡️ Data:", error.response.data);
    } else {
      console.error("➡️ Network Error:", error.message);
    }

    throw error;
  }
};