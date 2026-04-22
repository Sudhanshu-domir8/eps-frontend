export type SidebarItem = {
  label: string;
  path: string;
  permission: string; // exact permission name returned by backend
  order?: number;
};

export const SIDEBAR_ITEMS: SidebarItem[] = [
  { label: "Dashboard", path: "/", permission: "DASHBOARD_READ", order: 10 },
  { label: "Organizations", path: "/organizations", permission: "ORG_READ", order: 20 },
  { label: "Companies", path: "/companies", permission: "ORG_COMPANY_READ", order: 25 },
  { label: "Employees", path: "/hr/employees", permission: "EMP_READ", order: 30 },

  { label: "Attendance", path: "/hr/attendance", permission: "HR_ATTENDANCE_READ", order: 35 },

  { label: "Departments", path: "/departments", permission: "DEPT_READ", order: 40 },
  { label: "Locations", path: "/locations", permission: "LOCATION_READ", order: 50 },
  { label: "Legal Units", path: "/legal-units", permission: "LEGALUNIT_READ", order: 60 },
  { label: "Products", path: "/products", permission: "PRODUCT_READ", order: 70 },
  { label: "Invoices", path: "/invoices", permission: "INVOICE_READ", order: 80 },
  { label: "Role Permissions", path: "/admin/role-permissions", permission: "ROLE_PERM_READ", order: 90 },
];