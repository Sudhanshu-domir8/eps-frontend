import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { departmentInsights, managerChecklist } from "./data";

const ManagerDepartmentInsights = () => {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-xl text-foreground">Department insights</CardTitle>
          <p className="text-sm text-muted-foreground">
            Quick operational signals for support, engineering, and sales managers.
          </p>
        </CardHeader>
        <CardContent className="grid gap-4 lg:grid-cols-3">
          {departmentInsights.map((insight) => (
            <div key={insight.department} className="rounded-xl border border-border bg-background p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">{insight.department}</p>
              <p className="mt-2 text-sm text-foreground">{insight.headline}</p>
              <div className="mt-4 space-y-3">
                {insight.metrics.map((metric) => (
                  <div key={metric.label} className="rounded-lg bg-muted/50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-muted-foreground">{metric.label}</span>
                      <span className="text-sm font-semibold text-foreground">{metric.value}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">{metric.note}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-border bg-card">
        <CardHeader>
          <CardTitle className="text-xl text-foreground">Manager checklist</CardTitle>
          <p className="text-sm text-muted-foreground">
            Priority follow-ups that keep department operations moving.
          </p>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Task</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Due</TableHead>
                  <TableHead>Priority</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {managerChecklist.map((item) => (
                  <TableRow key={item.title} className="hover:bg-muted/40">
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.department}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{item.owner}</TableCell>
                    <TableCell className="text-muted-foreground">{item.due}</TableCell>
                    <TableCell>
                      <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                        {item.priority}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ManagerDepartmentInsights;
