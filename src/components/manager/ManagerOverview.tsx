import { Users, Building2, ClipboardCheck, BriefcaseBusiness } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface ManagerOverviewProps {
  teamCount: number;
  departmentCount: number;
  pendingApprovals: number;
  directReports: number;
}

const ManagerOverview = ({ teamCount, departmentCount, pendingApprovals, directReports }: ManagerOverviewProps) => {
  const items = [
    {
      label: "Visible Employees",
      value: teamCount,
      note: "Direct reports and cross-team visibility",
      icon: Users,
    },
    {
      label: "Departments Tracked",
      value: departmentCount,
      note: "Support, Engineering, and Sales",
      icon: Building2,
    },
    {
      label: "Pending Approvals",
      value: pendingApprovals,
      note: "Leaves and document reviews",
      icon: ClipboardCheck,
    },
    {
      label: "Direct Reports",
      value: directReports,
      note: "Employees assigned to managers",
      icon: BriefcaseBusiness,
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="border-border bg-card">
          <CardContent className="flex items-start justify-between gap-4 p-5">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">{item.label}</p>
              <p className="text-3xl font-semibold text-foreground">{item.value}</p>
              <p className="text-xs text-muted-foreground">{item.note}</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-muted text-foreground">
              <item.icon className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ManagerOverview;
