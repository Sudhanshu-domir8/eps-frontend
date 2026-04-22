import { Link } from "react-router-dom";
import { Eye, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import StatusBadge from "@/components/StatusBadge";
import { TeamMember } from "./data";

interface ManagerTeamTableProps {
  members: TeamMember[];
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

const todayStatusStyles: Record<TeamMember["todayStatus"], string> = {
  Present: "bg-secondary text-secondary-foreground",
  "On Leave": "bg-muted text-muted-foreground",
  WFH: "bg-accent text-accent-foreground",
  "In Training": "bg-primary/10 text-primary",
  "Escalation Desk": "bg-muted text-foreground",
};

const ManagerTeamTable = ({ members, searchTerm, onSearchChange }: ManagerTeamTableProps) => {
  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <CardTitle className="text-xl text-foreground">Team visibility</CardTitle>
          <p className="text-sm text-muted-foreground">
            Managers can review direct reports and other department members in one place.
          </p>
        </div>
        <div className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchTerm}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search employees, roles, or departments"
            className="pl-9"
          />
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Employee</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Reporting To</TableHead>
                <TableHead>Access Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Today</TableHead>
                <TableHead>Shift</TableHead>
                <TableHead>Workload</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {members.map((member) => (
                <TableRow key={member.id} className="hover:bg-muted/40">
                  <TableCell>
                    <div>
                      <p className="font-medium text-foreground">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.id} · {member.role}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{member.department}</TableCell>
                  <TableCell className="text-muted-foreground">{member.reportingTo}</TableCell>
                  <TableCell>
                    <span className="inline-flex rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                      {member.employeeType}
                    </span>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={member.status} />
                  </TableCell>
                  <TableCell>
                    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${todayStatusStyles[member.todayStatus]}`}>
                      {member.todayStatus}
                    </span>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{member.shift}</TableCell>
                  <TableCell className="text-muted-foreground">{member.workload}</TableCell>
                  <TableCell className="text-right">
                    <Link to={`/hr/employees/${member.id}`}>
                      <Button variant="ghost" size="sm" className="gap-1.5">
                        <Eye className="h-4 w-4" /> View
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
        </div>
      </CardContent>
    </Card>
  );
};

export default ManagerTeamTable;
