import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { departmentSummaries } from "./data";

const ManagerDepartments = () => {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      {departmentSummaries.map((department) => (
        <Card key={department.id} className="border-border bg-card">
          <CardHeader className="space-y-3 pb-3">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Department</p>
                <CardTitle className="text-xl text-foreground">{department.name}</CardTitle>
              </div>
              <div className="rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                {department.headcount} members
              </div>
            </div>
            <p className="text-sm text-muted-foreground">Managed by {department.manager}</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="text-muted-foreground">Present</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{department.presentToday}</p>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="text-muted-foreground">Leaves</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{department.pendingLeaves}</p>
              </div>
              <div className="rounded-lg border border-border bg-background p-3">
                <p className="text-muted-foreground">Docs</p>
                <p className="mt-1 text-lg font-semibold text-foreground">{department.pendingDocuments}</p>
              </div>
            </div>
            <div className="rounded-lg border border-dashed border-border bg-muted/40 p-3">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Manager focus</p>
              <p className="mt-2 text-sm text-foreground">{department.focus}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ManagerDepartments;
