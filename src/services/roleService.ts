import API from "./api";

export const getRoles = async (): Promise<any[]> => {
  const url = "/api/admin/roles";
  try {
    console.log("📥 CALL:", url);
    const res = await API.get(url);
    console.log("✅ RESPONSE:", res.data);
    return res.data?.data ?? res.data ?? [];
  } catch (error) {
    console.error("❌ ERROR getRoles:", error);
    return [];
  }
};

export const getRole = async (roleId: number): Promise<any | null> => {
  const url = `/api/admin/roles/${roleId}`;
  try {
    console.log("📥 CALL:", url);
    const res = await API.get(url);
    console.log("✅ RESPONSE:", res.data);
    return res.data?.data ?? res.data ?? null;
  } catch (error) {
    console.error("❌ ERROR getRole:", error);
    return null;
  }
};

/* =========================
   📤 CREATE ROLE
========================= */
export const createRole = async (payload: any) => {
  console.log("🚀 API CALL → createRole");
  console.log("➡️ Payload:", payload);

  try {
    const res = await API.post(BASE_URL, payload);

    console.log("✅ RESPONSE → createRole", res.data);

    return res.data?.data || res.data;
  } catch (error: any) {
    console.error("❌ ERROR → createRole", error?.response?.data);
    throw error;
  }
};

/* =========================
   ✏️ UPDATE ROLE
========================= */
export const updateRole = async (id: number, payload: any) => {
  console.log("🚀 API CALL → updateRole");
  console.log("➡️ ID:", id);
  console.log("➡️ Payload:", payload);

  if (!id) return null;

  try {
    const res = await API.put(`${BASE_URL}/${id}`, payload);

    console.log("✅ RESPONSE → updateRole", res.data);

    return res.data?.data || res.data;
  } catch (error: any) {
    console.error("❌ ERROR → updateRole", error?.response?.data);
    throw error;
  }
};

/* =========================
   ❌ DELETE ROLE
========================= */
export const deleteRole = async (id: number) => {
  console.log("🚀 API CALL → deleteRole");
  console.log("➡️ ID:", id);

  if (!id) return null;

  try {
    const res = await API.delete(`${BASE_URL}/${id}`);

    console.log("✅ RESPONSE → deleteRole", res.data);

    return res.data;
  } catch (error: any) {
    console.error("❌ ERROR → deleteRole", error?.response?.data);
    throw error;
  }
};