import API from "./api";

export const getPermissions = async (): Promise<any[]> => {
  const url = "/api/admin/permissions";
  try {
    console.log("📥 CALL:", url);
    const res = await API.get(url);
    console.log("✅ RESPONSE:", res.data);
    return res.data?.data ?? res.data ?? [];
  } catch (error) {
    console.error("❌ ERROR getPermissions:", error);
    return [];
  }
};

export const getRolePermissions = async (roleId: number): Promise<number[]> => {
  const url = `/api/admin/role-permissions/${roleId}`;
  try {
    console.log("📥 CALL:", url);
    const res = await API.get(url);
    console.log("✅ RESPONSE:", res.data);
    return res.data?.data ?? res.data ?? [];
  } catch (error) {
    console.error("❌ ERROR getRolePermissions:", error);
    return [];
  }
};

export const assignPermission = async (payload: { roleId: number; permissionId: number }) => {
  const url = "/api/admin/assign-permission";
  try {
    console.log("📤 CALL:", url, payload);
    const res = await API.post(url, payload);
    console.log("✅ RESPONSE:", res.data);
    return res.data;
  } catch (error) {
    console.error("❌ ERROR assignPermission:", error);
    throw error;
  }
};

export const removePermission = async (payload: { roleId: number; permissionId: number }) => {
  const url = "/api/admin/remove-permission";
  try {
    console.log("📤 CALL:", url, payload);
    const res = await API.post(url, payload);
    console.log("✅ RESPONSE:", res.data);
    return res.data;
  } catch (error) {
    console.error("❌ ERROR removePermission:", error);
    throw error;
  }
};