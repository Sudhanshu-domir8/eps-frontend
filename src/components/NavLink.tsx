import { NavLink } from "@/components/ui/nav-link";

export default function AppSidebar() {

  const menuItems = [
    {
      title: "HR Dashboard",
      path: "/hr"
    },
    {
      title: "Attendance",
      path: "/hr/attendance"
    },
    {
      title: "Employees",
      path: "/hr/employees"
    },
    {
      title: "Payroll",
      path: "/hr/payroll"
    },
    {
      title: "Leave",
      path: "/hr/leave"
    },

     {
    title: "Leave Apply",
    path: "/leave-apply"
  },

    {
      title: "Documents",
      path: "/hr/documents"
    },
    {
      title: "Holiday Calendar",
      path: "/hr/holidays"
    },
    {
      title: "Manager",
      path: "/hr/manager"
    },

{
  title: "Leave Approval",
  path: "/manager/leave-approval"
},

    {
      title: "Employee Dashboard",
      path: "/employee/dashboard"
    },
    {
      title: "Role Management",
      path: "/settings/roles"
    }
  ];

  return (
    <div className="w-64 h-screen bg-slate-900 text-white flex flex-col">

      <div className="p-4 text-xl font-bold">
        EPS
      </div>

      <nav className="flex flex-col gap-2 p-3">

        {menuItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.path}
            className="p-2 rounded hover:bg-slate-700"
            activeClassName="bg-slate-700"
          >
            {item.title}
          </NavLink>
        ))}

      </nav>

    </div>
  );
}