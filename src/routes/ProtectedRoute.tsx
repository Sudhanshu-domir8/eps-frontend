import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { hasPermissionName, isSuperAdmin } from "@/utils/permission";

/* =========================
   🚫 UNAUTHORIZED PAGE
========================= */
export const Unauthorized: React.FC = () => (
  <div className="p-8 flex flex-col items-center justify-center h-[80vh]">
    <h2 className="text-2xl font-semibold text-red-600">
      🚫 Unauthorized
    </h2>
    <p className="mt-2 text-sm text-gray-600">
      You do not have permission to view this page.
    </p>
  </div>
);

/* =========================
   🔐 PROTECTED ROUTE
========================= */
type ProtectedRouteProps = {
  /** Single permission */
  permissionName?: string;

  /** Multiple permissions (ANY one can allow access) */
  permissionNames?: string[];

  children: React.ReactNode;
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  permissionName,
  permissionNames,
  children,
}) => {
  const { auth } = useAuth();

  const token = auth?.token;
  const role = auth?.role ?? auth?.user?.role ?? null;
  const perms = Array.isArray(auth?.permissions)
    ? auth.permissions
    : [];

  /* =========================
     DEBUG LOGS
  ========================= */
  // eslint-disable-next-line no-console
  console.log("ProtectedRoute Debug:", {
    hasToken: !!token,
    role,
    permissionName,
    permissionNames,
    perms,
  });

  /* =========================
     LOGIN CHECK
  ========================= */
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  /* =========================
     SUPER ADMIN BYPASS
  ========================= */
  if (isSuperAdmin(role, perms)) {
    // eslint-disable-next-line no-console
    console.log("ProtectedRoute: Super Admin Access Granted");
    return <>{children}</>;
  }

  /* =========================
     PERMISSION CHECK
  ========================= */
  let allowed = true;

  // Single permission mode
  if (permissionName) {
    allowed = hasPermissionName(permissionName, perms);
  }

  // Multi-permission mode (ANY one matches)
  if (permissionNames && permissionNames.length > 0) {
    allowed = permissionNames.some((perm) =>
      hasPermissionName(perm, perms)
    );
  }

  // eslint-disable-next-line no-console
  console.log("ProtectedRoute Allowed:", allowed);

  if (!allowed) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;