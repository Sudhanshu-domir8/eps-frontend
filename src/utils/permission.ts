/* =========================
   👤 GET USER
========================= */
export const getUser = () => {
  try {
    const user = localStorage.getItem("user");
    if (!user) return null;

    return JSON.parse(user);
  } catch {
    console.error("❌ Invalid user in localStorage");
    return null;
  }
};

/* =========================
   🔐 GET TOKEN
========================= */
export const getToken = () => {
  return localStorage.getItem("token");
};

/* =========================
   GET PERMISSIONS
========================= */
export const getPermissions = (): string[] => {
  try {
    const permissions = localStorage.getItem("permissions");
    if (!permissions) return [];

    const parsed = JSON.parse(permissions);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    console.error("❌ Invalid permissions in localStorage");
    return [];
  }
};

/* =========================
   👑 GET ROLE
========================= */
export const getRole = () => {
  try {
    return localStorage.getItem("role");
  } catch {
    return null;
  }
};

/* =========================
   🔐 IS AUTHENTICATED
========================= */
export const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

/* =========================
   🚪 LOGOUT
========================= */
export const logout = () => {
  localStorage.clear();
  window.dispatchEvent(new Event("auth:logout"));
};

/* =========================
   🔍 NORMALIZE
========================= */
export const normalize = (s?: string | null) =>
  typeof s === "string" ? s.trim().toUpperCase() : "";

/* =========================
   🔍 CHECK PERMISSION NAME
========================= */
export const hasPermissionName = (
  permissionName?: string,
  permissions?: string[] | null
): boolean => {
  try {
    if (!permissionName) return false;

    const target = normalize(permissionName);

    let perms = permissions;

    // 🔥 FIX 1: always fallback safely
    if (!Array.isArray(perms) || perms.length === 0) {
      perms = getPermissions();
    }

    const normalizedPerms = perms.map((p) => normalize(p));

    const allowed = normalizedPerms.includes(target);

    console.log("🔍 Permission Check:", {
      target,
      userPermissions: normalizedPerms,
      allowed,
    });

    return allowed;
  } catch (err) {
    console.error("❌ hasPermissionName error:", err);
    return false;
  }
};

/* =========================
   🔐 GENERIC CHECK
========================= */
export const hasPermission = (
  permissionOrApiPattern: string,
  method?: string
): boolean => {
  // 🔥 FIX 2: always use name-based check
  if (!method) {
    return hasPermissionName(permissionOrApiPattern);
  }

  // (optional API pattern logic)
  return false;
};

/* =========================
   👑 SUPER ADMIN CHECK
========================= */
export const isSuperAdmin = (
  role?: string | null,
  permissions?: string[] | null
): boolean => {
  const r = normalize(role);

  // 🔥 FIX 3: role based check
  if (r === "SUPER_ADMIN") return true;

  // 🔥 fallback using permissions
  const perms = permissions || getPermissions();

  const normalized = perms.map((p) => normalize(p));

  return normalized.includes("ALL") || normalized.includes("ADMIN");
};