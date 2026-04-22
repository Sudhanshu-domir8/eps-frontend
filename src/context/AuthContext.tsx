import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

export type User = {
  userId?: number | string;
  name?: string;
  fullName?: string;
  email?: string;
  role?: string;
  [k: string]: any;
};

export type AuthState = {
  token: string | null;
  user: User | null;
  role: string | null;
  permissions: string[];
};

export type AuthContextType = {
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
    // debug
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