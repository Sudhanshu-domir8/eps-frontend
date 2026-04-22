import API from "./api";

// 🔐 LOGIN
export const login = async (data: any) => {
  console.log("🚀 API CALL → login");
  console.log("➡️ Payload:", data);

  try {
    const res = await API.post("/api/auth/login", data);

    console.log("✅ LOGIN RESPONSE =======================");
    console.log("➡️ Status:", res.status);
    console.log("➡️ Data:", res.data);
    console.log("=========================================");

    const token = res.data?.token;
    const permissions = res.data?.permissions || [];
    const user = res.data?.user;

    // ⚠️ VALIDATION (VERY IMPORTANT)
    if (!token) {
      console.error("❌ TOKEN NOT FOUND IN RESPONSE");
      throw new Error("Invalid login response: token missing");
    }

    // ✅ SAVE EVERYTHING (SAFE WAY)
    localStorage.setItem("token", token);
    localStorage.setItem("permissions", JSON.stringify(permissions));
    localStorage.setItem("user", JSON.stringify(user));

    console.log("💾 SAVED DATA ===========================");
    console.log("➡️ TOKEN:", token);
    console.log("➡️ PERMISSIONS:", permissions);
    console.log("➡️ USER:", user);
    console.log("=========================================");

    return res.data;
  } catch (err: any) {
    console.error("❌ LOGIN ERROR ==========================");

    if (err?.response) {
      console.error("➡️ Status:", err.response.status);
      console.error("➡️ Error Data:", err.response.data);
    } else {
      console.error("➡️ Network Error:", err.message);
    }

    console.log("=========================================");

    throw err;
  }
};

// 🚪 LOGOUT (ADD THIS - VERY IMPORTANT)
export const logout = () => {
  console.log("🚪 LOGOUT CALLED");

  localStorage.removeItem("token");
  localStorage.removeItem("permissions");
  localStorage.removeItem("user");

  console.log("🗑️ Cleared LocalStorage");

  // Avoid hard reload; AuthContext listens and will clear state + navigate.
  window.dispatchEvent(new Event("auth:logout"));
};

// 👤 GET CURRENT USER
export const getCurrentUser = () => {
  console.log("📥 GET CURRENT USER");

  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    console.log("➡️ USER:", user);

    return user;
  } catch (err) {
    console.error("❌ USER PARSE ERROR:", err);
    return null;
  }
};

// 🔐 GET TOKEN
export const getToken = () => {
  const token = localStorage.getItem("token");

  console.log("🔐 GET TOKEN:", token);

  return token;
};

// 🔐 GET PERMISSIONS
export const getPermissions = () => {
  try {
    const permissions = JSON.parse(
      localStorage.getItem("permissions") || "[]"
    );

    console.log("📦 GET PERMISSIONS:", permissions);

    return permissions;
  } catch (err) {
    console.error("❌ PERMISSION PARSE ERROR:", err);
    return [];
  }
};

//  CHECK AUTH
export const isAuthenticated = () => {
  const token = localStorage.getItem("token");

  console.log(" IS AUTHENTICATED:", !!token);

  return !!token;
};