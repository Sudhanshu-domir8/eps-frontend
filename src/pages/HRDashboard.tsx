import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import AppLayout from "@/components/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  CalendarDays,
  DollarSign,
  UserCheck,
  Briefcase,
  Building2,
  ArrowRightLeft,
  UserPlus,
  ArrowUpRight,
  TrendingUp,
  RefreshCw,
  Plus
} from "lucide-react";

// Assuming you have a centralized API utility. 
// If not, replace this with your axios instance import.
import api from "@/services/api"; 
import { hasPermission } from "@/utils/permission";

/* =========================
   TYPES & CONFIG
========================= */
interface DashboardStats {
  totalEmployees?: number;
  activeEmployees?: number;
  attendance?: string | number;
  leaves?: number;
  payroll?: number | string;
  departments?: number;
  positions?: number;
  pendingTransfers?: number;
  pendingLeaves?: number;
  newJoiners?: number;
}

const STATS_CONFIG = [
  {
    label: "Total Employees",
    key: "totalEmployees",
    icon: Users,
    route: "/hr/employees",
    permission: "EMP_READ",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    label: "Today's Attendance",
    key: "attendance",
    icon: UserCheck,
    route: "/hr/attendance",
    permission: "HR_ATTENDANCE_READ",
    color: "text-emerald-600",
    bg: "bg-emerald-50",
  },
  {
    label: "Leave Requests",
    key: "pendingLeaves",
    icon: CalendarDays,
    route: "/hr/leaves",
    permission: "HR_LEAVE_READ",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
  {
    label: "Monthly Payroll",
    key: "payroll",
    icon: DollarSign,
    route: "/hr/payroll",
    permission: "EMP_COMPANY_READ",
    color: "text-rose-600",
    bg: "bg-rose-50",
  },
  {
    label: "Departments",
    key: "departments",
    icon: Building2,
    route: "/hr/departments",
    permission: "DEPT_READ",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    label: "Pending Transfers",
    key: "pendingTransfers",
    icon: ArrowRightLeft,
    route: "/hr/transfers",
    permission: "TRANSFER_READ",
    color: "text-cyan-600",
    bg: "bg-cyan-50",
  }
];

/* =========================
   SKELETON COMPONENT
========================= */
const StatSkeleton = () => (
  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {[1, 2, 3, 4].map((i) => (
      <Card key={i} className="animate-pulse">
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <div className="space-y-2">
              <div className="h-4 w-24 bg-gray-200 rounded"></div>
              <div className="h-8 w-16 bg-gray-200 rounded"></div>
            </div>
            <div className="h-12 w-12 bg-gray-100 rounded-lg"></div>
          </div>
        </CardContent>
      </Card>
    ))}
  </div>
);

/* =========================
   🚀 MAIN COMPONENT
========================= */
const HRDashboard = () => {
  const navigate = useNavigate();
  const [statsData, setStatsData] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  if (!hasPermission("DASHBOARD_READ")) {
    return <Navigate to="/unauthorized" />;
  }

  const fetchDashboard = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/api/admin/dashboard/stats");
      // Normalize different backend response formats
      const data = res.data?.data || res.data?.result || res.data;
      setStatsData(data);
    } catch (err: any) {
      console.error("❌ Dashboard Load Error:", err);
      setError("Failed to load dashboard data. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const allowedStats = useMemo(() => 
    STATS_CONFIG.filter((stat) => hasPermission(stat.permission)),
  []);

  return (
    <AppLayout 
      title="HR Command Center" 
      subtitle="Real-time workforce analytics and management"
    >
      <div className="space-y-8 p-1">
        
        {/* Error State */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex justify-between items-center">
            <p className="text-sm font-medium">{error}</p>
            <button onClick={fetchDashboard} className="flex items-center gap-1 text-xs underline font-bold">
              <RefreshCw className="h-3 w-3" /> Retry
            </button>
          </div>
        )}

        {/* Loading / Grid */}
        {loading ? (
          <StatSkeleton />
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {allowedStats.map((stat) => {
              const Icon = stat.icon;
              const value = statsData?.[stat.key as keyof DashboardStats];
              const displayValue = value !== undefined && value !== null ? value : "0";

              return (
                <Card
                  key={stat.label}
                  className="group cursor-pointer border-none shadow-sm hover:shadow-md transition-all duration-300 ring-1 ring-gray-200 hover:ring-primary/50"
                  onClick={() => navigate(stat.route)}
                >
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                          {stat.label}
                        </p>
                        <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                          {displayValue}
                        </h3>
                        <div className="flex items-center gap-1 mt-2 text-[10px] font-medium text-emerald-600">
                          <TrendingUp className="h-3 w-3" />
                          <span>Live updates</span>
                        </div>
                      </div>
                      <div className={`p-3 rounded-xl ${stat.bg} ${stat.color} transition-transform group-hover:scale-110`}>
                        <Icon className="h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Secondary Row: Quick Actions & Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Quick Actions */}
          <Card className="lg:col-span-1 border-none shadow-sm ring-1 ring-gray-200">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => navigate("/hr/employees/add")}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-gray-300 hover:border-primary hover:bg-primary/5 transition-all gap-2"
              >
                <div className="p-2 bg-primary/10 rounded-full text-primary"><UserPlus className="h-5 w-5" /></div>
                <span className="text-xs font-bold">Add Employee</span>
              </button>
              <button 
                onClick={() => navigate("/hr/leaves/approve")}
                className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-gray-300 hover:border-primary hover:bg-primary/5 transition-all gap-2"
              >
                <div className="p-2 bg-amber-100 rounded-full text-amber-600"><CalendarDays className="h-5 w-5" /></div>
                <span className="text-xs font-bold">Approve Leaves</span>
              </button>
            </CardContent>
          </Card>

          {/* Recent Joiners / Activity (Placeholder for Table/List) */}
          <Card className="lg:col-span-2 border-none shadow-sm ring-1 ring-gray-200">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-bold">New Hires This Month</CardTitle>
              <button className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
                View All <ArrowUpRight className="h-3 w-3" />
              </button>
            </CardHeader>
            <CardContent>
              {statsData?.newJoiners ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700">SD</div>
                      <div>
                        <p className="text-sm font-bold">Sudhanshu Domir</p>
                        <p className="text-[10px] text-muted-foreground">Java Developer • Backend</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold bg-white px-2 py-1 rounded shadow-sm border">Recent</span>
                  </div>
                  {/* Map your actual recent employees here */}
                </div>
              ) : (
                <div className="h-32 flex flex-col items-center justify-center text-muted-foreground">
                   <Briefcase className="h-8 w-8 mb-2 opacity-20" />
                   <p className="text-sm">No recent joiners found</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <footer className="mt-8 flex items-center gap-2 px-1">
           <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
           <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
             System Status: All systems operational • Access restricted by role permissions
           </p>
        </footer>
      </div>
    </AppLayout>
  );
};

export default HRDashboard;