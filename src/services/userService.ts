import API from "./api"; // ✅ FIXED (.js removed)

const BASE_URL = "/api/admin/users";

/* =========================
   📥 GET ALL USERS
========================= */
export const getUsers = async () => {
  console.log("🚀 API CALL → getUsers");

  try {
    const res = await API.get(BASE_URL);

    console.log("✅ RESPONSE → getUsers", res.data);

    const data = res.data?.data || [];

    console.log("➡️ FINAL USERS:", data);

    return data;
  } catch (error: any) {
    console.error("❌ ERROR → getUsers");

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
   📤 CREATE USER
========================= */
export const createUser = async (payload: any) => {
  console.log("🚀 API CALL → createUser");
  console.log("➡️ Payload:", payload);

  try {
    const res = await API.post(BASE_URL, payload);

    console.log("✅ RESPONSE → createUser", res.data);

    return res.data?.data || res.data;
  } catch (error: any) {
    console.error("❌ ERROR → createUser", error?.response?.data);
    throw error;
  }
};

/* =========================
   ✏️ UPDATE USER
========================= */
export const updateUser = async (id: number, payload: any) => {
  console.log("🚀 API CALL → updateUser");
  console.log("➡️ ID:", id);
  console.log("➡️ Payload:", payload);

  if (!id) return null;

  try {
    const res = await API.put(`${BASE_URL}/${id}`, payload);

    console.log("✅ RESPONSE → updateUser", res.data);

    return res.data?.data || res.data;
  } catch (error: any) {
    console.error("❌ ERROR → updateUser", error?.response?.data);
    throw error;
  }
};

/* =========================
   ❌ DELETE USER
========================= */
export const deleteUser = async (id: number) => {
  console.log("🚀 API CALL → deleteUser");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.delete(`${BASE_URL}/${id}`);

    console.log("✅ RESPONSE → deleteUser", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → deleteUser", error?.response?.data);
    throw error;
  }
};

/* =========================
   🔄 UPDATE USER STATUS
========================= */
export const updateUserStatus = async (id: number, status: string) => {
  console.log("🚀 API CALL → updateUserStatus");
  console.log("➡️ ID:", id);
  console.log("➡️ Status:", status);

  if (!id || !status) return null;

  try {
    const res = await API.patch(
      `${BASE_URL}/${id}/status`,
      { status }
    );

    console.log("✅ RESPONSE → updateUserStatus", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → updateUserStatus", error?.response?.data);
    throw error;
  }
};

/* =========================
   🏢 USERS BY ORGANIZATION
========================= */
export const getUsersByOrganization = async (orgId: number) => {
  console.log("🚀 API CALL → getUsersByOrganization");
  console.log("➡️ Org ID:", orgId);

  if (!orgId) return [];

  try {
    const res = await API.get(
      `${BASE_URL}/organization/${orgId}`
    );

    console.log("✅ RESPONSE → getUsersByOrganization", res.data);

    return res.data?.data || [];
  } catch (error: any) {
    console.error("❌ ERROR → getUsersByOrganization", error?.response?.data);
    return [];
  }
};

/* =========================
   🏢 USERS BY DEPARTMENT
========================= */
export const getUsersByDepartment = async (deptId: number) => {
  console.log("🚀 API CALL → getUsersByDepartment");
  console.log("➡️ Dept ID:", deptId);

  if (!deptId) return [];

  try {
    const res = await API.get(
      `${BASE_URL}/department/${deptId}`
    );

    console.log("✅ RESPONSE → getUsersByDepartment", res.data);

    return res.data?.data || [];
  } catch (error: any) {
    console.error("❌ ERROR → getUsersByDepartment", error?.response?.data);
    return [];
  }
};