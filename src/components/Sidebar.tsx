import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { toast } from "sonner";
import { getPermissions } from "@/services/permissionService";

import { SIDEBAR_ITEMS } from "@/config/sidebarConfig";
import { hasPermission, isSuperAdmin } from "@/utils/permission";
import { useAuth } from "@/context/AuthContext";

type User = {
  userId?: number | string;
  name?: string;
  fullName?: string;
  email?: string;
  role?: string;
  [k: string]: any;
};

type AuthState = {
  token: string | null;
  user: User | null;
  role: string | null;
  permissions: string[];
};

type AuthContextType = {
  auth: AuthState;
  setAuthFromLogin: (payload: { token: string; user?: User; role?: string; permissions?: string[] }) => void;
  clearAuth: () => void;
  refreshFromStorage: () => void;
};

const TOKEN_KEY = "token";
const USER_KEY = "user";
const PERMS_KEY = "permissions";
const ROLE_KEY = "role";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();

  const [auth, setAuth] = useState<AuthState>(() => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const user = localStorage.getItem(USER_KEY);
      const role = localStorage.getItem(ROLE_KEY);
      const perms = localStorage.getItem(PERMS_KEY);
      return {
        token: token || null,
        user: user ? JSON.parse(user) : null,
        role: role || null,
        permissions: perms ? JSON.parse(perms) : [],
      };
    } catch (err) {
      console.error("AuthContext init parse error:", err);
      return { token: null, user: null, role: null, permissions: [] };
    }
  });

  // Persist whenever auth changes
  useEffect(() => {
    try {
      if (auth.token) localStorage.setItem(TOKEN_KEY, auth.token);
      else localStorage.removeItem(TOKEN_KEY);

      if (auth.user) localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
      else localStorage.removeItem(USER_KEY);

      if (auth.role) localStorage.setItem(ROLE_KEY, auth.role);
      else localStorage.removeItem(ROLE_KEY);

      localStorage.setItem(PERMS_KEY, JSON.stringify(auth.permissions || []));
    } catch (err) {
      console.error("AuthContext persist error:", err);
    }
  }, [auth]);

  useEffect(() => {
    // debug on mount
    console.log("AuthProvider initialized:", auth);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setAuthFromLogin = (payload: { token: string; user?: User; role?: string; permissions?: string[] }) => {
    const roleFromPayload = payload.role ?? payload.user?.role ?? null;
    const permsFromPayload = Array.isArray(payload.permissions)
      ? payload.permissions
      : Array.isArray(payload.user?.permissions)
      ? payload.user!.permissions
      : [];
    const next: AuthState = {
      token: payload.token,
      user: payload.user ?? null,
      role: roleFromPayload ?? null,
      permissions: permsFromPayload.map((p) => (typeof p === "string" ? p : String(p))).filter(Boolean),
    };
    console.log("AuthContext setAuthFromLogin:", next);
    setAuth(next);
  };

  const clearAuth = () => {
    setAuth({ token: null, user: null, role: null, permissions: [] });
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(ROLE_KEY);
      localStorage.removeItem(PERMS_KEY);
    } catch {}
    navigate("/login");
  };

  const refreshFromStorage = () => {
    try {
      const token = localStorage.getItem(TOKEN_KEY);
      const userRaw = localStorage.getItem(USER_KEY);
      const role = localStorage.getItem(ROLE_KEY);
      const permsRaw = localStorage.getItem(PERMS_KEY);
      const next: AuthState = {
        token: token || null,
        user: userRaw ? JSON.parse(userRaw) : null,
        role: role || null,
        permissions: permsRaw ? JSON.parse(permsRaw) : [],
      };
      console.log("AuthContext refreshFromStorage:", next);
      setAuth(next);
    } catch (err) {
      console.error("AuthContext refreshFromStorage error:", err);
    }
  };

  const value = useMemo(() => ({ auth, setAuthFromLogin, clearAuth, refreshFromStorage }), [auth]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};

type Permission = {
  id: number;
  permissionName?: string;
  apiPattern?: string;
  method?: string;
  module?: string;
};

export default function RolePermissionManagement(): JSX.Element {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Record<number, boolean>>({}); // ui-only selected state

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await getPermissions();
        const list = Array.isArray(res) ? res : res?.data ?? [];
        setPermissions(list);
      } catch (err) {
        console.error("Failed to load permissions:", err);
        toast.error("Failed to load permissions");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const grouped = useMemo(() => {
    const g: Record<string, Permission[]> = {};
    permissions.forEach((p) => {
      const mod = (p.module || p.apiPattern || "misc").toString().split("/").filter(Boolean)[1] || "MISC";
      const k = mod.toUpperCase();
      g[k] = g[k] || [];
      g[k].push(p);
    });
    return g;
  }, [permissions]);

  const toggle = (id: number) => {
    setSelected((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const preparePayload = () => {
    const checked = Object.entries(selected).filter(([_, v]) => v).map(([k]) => Number(k));
    const payload = {
      roleId: -1, // UI-only, not wired to backend here
      permissionIds: checked,
    };
    console.log("Prepared payload to save role-permissions:", payload);
    toast.success("Prepared payload logged to console");
  };

  const { auth } = useAuth();

  const user = auth?.user;

  const role = auth?.role ?? user?.role ?? null;

  const permissionsFallback = auth?.permissions ?? null;

  const isSuperAdminRole = isSuperAdmin(role, permissionsFallback);

  // 🔥 DEBUG (optional)
  console.log("SIDEBAR PERMISSIONS:", permissionsFallback);

  return (
    <AppLayout title="Role Permission Management" subtitle="Preview and prepare permission assignment">
      <div className="flex">
        <aside className="w-64 bg-white border-r h-full">
          <div className="p-4 border-b">
            <div className="text-sm font-semibold">
              {user?.fullName || "User"}
            </div>
            <div className="text-xs text-gray-500">
              {user?.email || "-"}
            </div>
          </div>

          <nav className="p-4 space-y-1">

            {/* ================= OLD STATIC CODE (UNCHANGED) ================= */}

            {isSuperAdminRole && (
              <NavLink
                to="/organizations"
                className={({ isActive }) =>
                  `block px-3 py-2 rounded ${
                    isActive ? "bg-gray-100 font-medium" : "hover:bg-gray-50"
                  }`
                }
              >
                Organizations
              </NavLink>
            )}

            {isSuperAdminRole && (
              <NavLink
                to="/hr/employees"
                className={({ isActive }) =>
                  `block px-3 py-2 rounded ${
                    isActive ? "bg-gray-100 font-medium" : "hover:bg-gray-50"
                  }`
                }
              >
                Employees
              </NavLink>
            )}

            {isSuperAdminRole && (
              <NavLink
                to="/locations"
                className={({ isActive }) =>
                  `block px-3 py-2 rounded ${
                    isActive ? "bg-gray-100 font-medium" : "hover:bg-gray-50"
                  }`
                }
              >
                Locations
              </NavLink>
            )}

            {isSuperAdminRole && (
              <NavLink
                to="/invoices"
                className={({ isActive }) =>
                  `block px-3 py-2 rounded ${
                    isActive ? "bg-gray-100 font-medium" : "hover:bg-gray-50"
                  }`
                }
              >
                Invoices
              </NavLink>
            )}

            {isSuperAdminRole && (
              <NavLink
                to="/products"
                className={({ isActive }) =>
                  `block px-3 py-2 rounded ${
                    isActive ? "bg-gray-100 font-medium" : "hover:bg-gray-50"
                  }`
                }
              >
                Products
              </NavLink>
            )}

            {/* ================= NEW DYNAMIC SIDEBAR (ADDED) ================= */}

            {SIDEBAR_ITEMS.map((item) => {
              if (!isSuperAdminRole && !hasPermission(item.permission, permissionsFallback)) return null;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `block px-3 py-2 rounded ${
                      isActive
                        ? "bg-gray-100 font-medium"
                        : "hover:bg-gray-50"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              );
            })}

            {true && (
              <NavLink
                to="/settings/role-permissions"
                className={({ isActive }) =>
                  `block px-3 py-2 rounded ${isActive ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`
                }
              >
                Role Permissions (FORCED)
              </NavLink>
            )}

            {console.log("USER PERMISSIONS:", permissions)}

            {(isSuperAdmin(role, permissions) || hasPermission("ROLE_PERMISSION_ASSIGN", permissions)) && (
              <NavLink
                to="/settings/role-permissions"
                className={({ isActive }) =>
                  `block px-3 py-2 rounded ${isActive ? "bg-gray-100 font-medium" : "hover:bg-gray-50"}`
                }
              >
                Role Permissions
              </NavLink>
            )}

          </nav>
        </aside>

        <div className="flex-1 p-6">
          {loading ? (
            <div className="text-center py-8 text-gray-500">Loading permissions...</div>
          ) : (
            <>
              {Object.keys(grouped).map((module) => (
                <div key={module} className="mb-6 bg-white border rounded p-4">
                  <h4 className="text-sm font-semibold mb-3">{module}</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {grouped[module].map((p) => (
                      <label key={p.id} className="flex items-center gap-3 p-2 border rounded">
                        <input type="checkbox" checked={!!selected[p.id]} onChange={() => toggle(p.id)} />
                        <div>
                          <div className="font-medium">{p.permissionName || p.apiPattern}</div>
                          <div className="text-xs text-gray-500">{p.apiPattern} • {p.method}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex justify-end mt-4">
                <button
                  onClick={preparePayload}
                  className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                >
                  Prepare Save (logs payload)
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}