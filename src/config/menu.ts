import {
  LayoutDashboard,
  Building2,
  Briefcase,
  MapPin,
  Users,
  UserRound,
  Receipt,
  Package,
  FileBadge,
  CalendarDays,
  ArrowRightLeft,
  Layers,
  Box,
  UserCheck,
} from "lucide-react";

/* =========================================
   FINAL RBAC SIDEBAR MENU CONFIG
   Proper Role Separation
   Employee / HR / Manager / Business
========================================= */

export const menuItems = [
  /* ================= GENERAL ================= */
  {
    section: "General",
    items: [
      {
        label: "Dashboard",
        path: "/hr",
        icon: LayoutDashboard,
        permission: "DASHBOARD_READ",
      },
    ],
  },

  /* ================= EMPLOYEE ================= */
  {
    section: "Employee",
    items: [
      {
        label: "Leave Apply",
        path: "/leave-apply",
        icon: CalendarDays,
        permission: "EMP_LEAVE_APPLY",
      },
      {
        label: "Documents",
        path: "/employee/documents",
        icon: FileBadge,
        permission: "EMP_DOC_READ",
      },
      {
        label: "Transfer",
        path: "/employee/transfer",
        icon: ArrowRightLeft,
        permission: "EMP_TRANSFER",
      },
    ],
  },

  /* ================= ORGANIZATION SETUP ================= */
  {
    section: "Organization Setup",
    items: [
      {
        label: "Organizations",
        path: "/organizations",
        icon: Building2,
        permission: "ORG_READ",
      },
      {
        label: "Companies",
        path: "/companies",
        icon: Briefcase,
        permission: "ORG_COMPANY_READ",
      },
      {
        label: "Locations",
        path: "/locations",
        icon: MapPin,
        permission: "LOCATION_READ",
      },
      {
        label: "Legal Units",
        path: "/admin/legal-units",
        icon: Building2,
        permission: "LEGAL_READ",
      },
      {
        label: "Branches",
        path: "/admin/branches",
        icon: Building2,
        permission: "BRANCH_READ",
      },
    ],
  },

  /* ================= HR MANAGEMENT ================= */
  {
    section: "HR Management",
    items: [
      {
        label: "Employees",
        path: "/hr/employees",
        icon: Users,
        permission: "HR_EMP_READ",
      },
      {
        label: "Departments",
        path: "/admin/departments",
        icon: Layers,
        permission: "DEPT_READ",
      },
      {
        label: "Positions",
        path: "/admin/positions",
        icon: Briefcase,
        permission: "POSITION_READ",
      },
      {
        label: "Attendance",
        path: "/hr/attendance",
        icon: CalendarDays,
        permission: "HR_ATTENDANCE_READ",
      },
    ],
  },

  /* ================= MANAGER ================= */
  {
    section: "Manager",
    items: [
      {
        label: "Leave Approval",
        path: "/manager/leave-approval",
        icon: UserCheck,
        permission: "MANAGER_LEAVE_PENDING",
      },
    ],
  },

  /* ================= BUSINESS ================= */
  {
    section: "Business",
    items: [
      {
        label: "Clients",
        path: "/admin/clients",
        icon: UserRound,
        permission: "CLIENT_READ",
      },
      {
        label: "Client Products",
        path: "/admin/client-products",
        icon: Box,
        permission: "CLIENT_PRODUCT_READ",
      },
      {
        label: "Invoices",
        path: "/admin/invoices",
        icon: Receipt,
        permission: "INVOICE_READ",
      },
      {
        label: "Products",
        path: "/admin/products",
        icon: Package,
        permission: "PRODUCT_READ",
      },
      {
        label: "WHT Certificates",
        path: "/admin/wht-certificates",
        icon: FileBadge,
        permission: "WHT_CERT_READ_ALL",
      },
    ],
  },

  /* ================= SETTINGS ================= */
  {
    section: "Settings",
    items: [
      {
        label: "Role Permissions",
        path: "/settings/role-permissions",
        icon: FileBadge,
        permission: "ROLE_PERMISSION_READ",
      },
      {
        label: "Leaves",
        path: "/hr/leaves",
        icon: CalendarDays,
        permission: "HR_LEAVE_READ",
      },
    ],
  },
];