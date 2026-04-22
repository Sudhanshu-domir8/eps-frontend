import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, Navigate } from "react-router-dom";

import { ProtectedRoute, Unauthorized } from "./routes/ProtectedRoute";

/* ===== PAGES ===== */

import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOTP from "./pages/VerifyOTP";
import ChangePassword from "./pages/ChangePassword";

import Organizations from "./pages/Organizations";
import Companies from "./pages/Companies";
import Locations from "./pages/Locations";
import Departments from "./pages/Departments";
import LegalUnits from "@/pages/LegalUnits";

import HRDashboard from "./pages/HRDashboard";
import Attendance from "./pages/Attendance";
import Employees from "./pages/Employees";
import Payroll from "./pages/Payroll";
import LeaveManagement from "./pages/LeaveManagement";
import EmployeeDocuments from "@/pages/EmployeeDocuments";
import HolidayCalendar from "./pages/HolidayCalendar";
import EmployeeProfile from "./pages/EmployeeProfile";
import ManagerDashboard from "./pages/ManagerDashboard";

import EmployeeDashboard from "./pages/EmployeeDashboard";

import RoleManagement from "./pages/RoleManagement";
import UserManagement from "./pages/UserManagement";
import RolePermissionPage from "./pages/admin/RolePermissionPage";

import ClientsPage from "./pages/Clients";
import ClientProductsPage from "./pages/ClientProducts";
import InvoicesPage from "./pages/Invoices";
import ProductsPage from "./pages/Products";
import WHTCertificatesPage from "./pages/WHTCertificates";
import HRLeaves from "@/pages/HRLeaves";
import EmployeeTransfer from "@/pages/EmployeeTransfer";
import Branches from "@/pages/Branches";
import Positions from "@/pages/hr/Positions";

import NotFound from "./pages/NotFound";
import AddEmployee from "./pages/hr/AddEmployee";
import LeaveApply from "./pages/LeaveApply";

/* ===== MANAGER LEAVE APPROVAL (fixed import) ===== */
import LeaveApproval from "./pages/manager/LeaveApproval";

/* ===== QUERY CLIENT ===== */

const queryClient = new QueryClient();

/* ===== APP ===== */

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />

        <Routes>

          {/* 🔥 DEFAULT REDIRECT FIX */}
          <Route
            path="/"
            element={<Navigate to="/login" replace />}
          />

          {/* AUTH */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          <Route path="/change-password" element={<ChangePassword />} />

          {/* 🚫 UNAUTHORIZED */}
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* ================= PROTECTED ROUTES ================= */}

          {/* IMPORTANT: place more specific routes before generic parent routes where ambiguity may arise.
              Also ensure permission string names match those used by sidebar/menu. */}

          {/* Attendance (specific) */}
 <Route
  path="/hr/attendance"
  element={
    <ProtectedRoute permissionName="HR_ATTENDANCE_READ">
      <Attendance />
    </ProtectedRoute>
  }
/>

          {/* Dashboard (parent /hr) */}
          <Route
            path="/hr"
            element={
              <ProtectedRoute permissionName="DASHBOARD_READ">
                <HRDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/organizations"
            element={
              <ProtectedRoute permissionName="ORG_READ">
                <Organizations />
              </ProtectedRoute>
            }
          />

          <Route
            path="/companies"
            element={
              <ProtectedRoute permissionName="ORG_COMPANY_READ"> {/* ✅ FIXED */}
                <Companies />
              </ProtectedRoute>
            }
          />

          <Route
            path="/locations"
            element={
              <ProtectedRoute permissionName="LOCATION_READ">
                <Locations />
              </ProtectedRoute>
            }
          />

          <Route
            path="/departments"
            element={
              <ProtectedRoute permissionName="DEPT_READ">
                <Departments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hr/legal-units"
            element={
              <ProtectedRoute permissionName="LEGAL_READ">
                <LegalUnits />
              </ProtectedRoute>
            }
          />


<Route
  path="/leave-apply"
  element={
    <ProtectedRoute permissionName="EMP_LEAVE_APPLY">
      <LeaveApply />
    </ProtectedRoute>
  }
/>


          <Route
            path="/hr/employees"
            element={
              <ProtectedRoute permissionName="EMP_READ"> {/* ✅ FIXED */}
                <Employees />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hr/payroll"
            element={
              <ProtectedRoute permissionName="EMP_COMPANY_READ"> {/* ✅ FIXED */}
                <Payroll />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hr/leave"
            element={
              <ProtectedRoute permissionName="HR_LEAVE_READ">
                <LeaveManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hr/documents"
            element={
              <ProtectedRoute permissionName="HR_DOC_READ"> {/* ✅ FIXED */}
                <EmployeeDocuments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hr/holidays"
            element={
              <ProtectedRoute permissionName="ORG_COMPANY_READ"> {/* ✅ FIXED */}
                <HolidayCalendar />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hr/employees/:id"
            element={
              <ProtectedRoute permissionName="EMP_READ"> {/* ✅ FIXED */}
                <EmployeeProfile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hr/manager"
            element={
              <ProtectedRoute permissionName="MGR_PENDING">
                <ManagerDashboard />
              </ProtectedRoute>
            }
          />


          {/* ===== MANAGER LEAVE APPROVAL ROUTE ===== */}
          <Route
            path="/manager/leave-approval"
            element={
              <ProtectedRoute permissionName="MANAGER_LEAVE_PENDING">
                <LeaveApproval />
              </ProtectedRoute>
            }
          />


          <Route
            path="/hr/add-employee"
            element={
              <ProtectedRoute permissionName="EMP_CREATE"> {/* ✅ FIXED */}
                <AddEmployee />
              </ProtectedRoute>
            }
          />

          <Route
            path="/employee/dashboard"
            element={
              <ProtectedRoute permissionName="EMP_LEAVE_READ">
                <EmployeeDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings/users"
            element={
              <ProtectedRoute permissionName="USER_READ">
                <UserManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings/roles"
            element={
              <ProtectedRoute permissionName="ROLE_READ">
                <RoleManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/settings/role-permissions"
            element={
              <ProtectedRoute permissionName="ROLE_PERMISSION_READ">
                <RolePermissionPage />
              </ProtectedRoute>
            }
          />

          {/* ================= ADMIN (ERP) MODULES ================= */}

          <Route
            path="/admin/clients"
            element={
              <ProtectedRoute permissionName="CLIENT_READ">
                <ClientsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/client-products"
            element={
              <ProtectedRoute permissionName="CLIENT_PRODUCT_READ">
                <ClientProductsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/invoices"
            element={
              <ProtectedRoute permissionName="INVOICE_READ">
                <InvoicesPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/products"
            element={
              <ProtectedRoute permissionName="PRODUCT_READ">
                <ProductsPage />
              </ProtectedRoute>
            }
          />

<Route
  path="/admin/wht-certificates"
  element={
    <ProtectedRoute
      permissionNames={[
        "WHT_CERT_READ_ALL",
        "WHT_CERT_READ",
        "WHT_CERT_READ_BY_CLIENT"
      ]}
    >
      <WHTCertificatesPage />
    </ProtectedRoute>
  }
/>

          <Route
            path="/hr/leaves"
            element={
              <ProtectedRoute permissionName="HR_LEAVE_READ">
                <HRLeaves />
              </ProtectedRoute>
            }
          />

          {/* ADD: HR Employee Documents route */}
          <Route
            path="/employee/documents"
            element={
              <ProtectedRoute permissionName="EMP_DOC_READ">
                <EmployeeDocuments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/employee/transfer"
            element={
              <ProtectedRoute permissionName="EMP_TRANSFER">
                <EmployeeTransfer />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/departments"
            element={
              <ProtectedRoute permissionName="DEPT_READ">
                <Departments />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/legal-units"
            element={
              <ProtectedRoute permissionName="LEGAL_READ">
                <LegalUnits />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/branches"
            element={
              <ProtectedRoute permissionName="BRANCH_READ">
                <Branches />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/positions"
            element={
              <ProtectedRoute permissionName="POSITION_READ">
                <Positions />
              </ProtectedRoute>
            }
          />

          {/* ❗ FINAL FALLBACK FIX */}
          <Route
            path="*"
            element={<Navigate to="/login" replace />}
          />

        </Routes>

      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;